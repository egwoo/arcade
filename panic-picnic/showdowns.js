'use strict';
// Table games share one moving object in screen space. A player's local "up"
// is the other end of the table in portrait, and each faces forward in landscape.
function pie(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*38,5,k,0,1);
    path('M-5 7 Q17 -3 23 -19 L31 -24',null,5);
    fist(28,-23,.84,.3);pop()
  }
  path('M-46 12 H46 L35 33 Q0 39 -35 33Z','#94b8d8',4);
  for(let j=-2;j<=2;j++)line(j*14,17,j*12,29,4,MILK);
  path('M-48 14 C-62 13 -56 0 -45 -6 C-49 -15 -38 -24 -24 -21 C-20 -36 -7 -34 0 -29 Q15 -40 24 -20 C35 -23 50 -20 45 -7 C63 -3 57 20 43 17 Q31 27 19 17 Q9 29 -5 18 Q-18 27 -29 17 Q-42 22 -48 14Z','#fffcdf',3.9);
  path('M-44 2 Q-36 10 -30 4 Q-21 15 -10 7 Q-5 18 5 12 Q13 21 19 9 Q32 19 39 7',null,4,'#ffd5ae');
  dot(-1,-32,12,RED,3.3);dot(-5,-36,3,MILK);
  path('M0 -40 Q3 -57 17 -56',null,3.6);
  face(0,-4,.68,'mad',t);pop()
}
function meatball(x,y,s,a,t,mood='panic'){
  place(x,y,s,a);dot(0,2,38,'#803523',4.6);dot(-3,-3,33,'#c9552f');
  for(let i=0;i<11;i++){
    const u=cos(i*TAU/11),v=sin(i*TAU/11);
    oval(u*28,v*29,5.2,3,i%3?'#8a3b27':'#ffa35a',0,INK,i)
  }
  path('M-36 -10 C-33 -40 -9 -45 6 -37 Q38 -39 38 -10 Q27 3 21 -11 Q18 -2 10 -16 Q1 -26 -16 -19 Q-23 -10 -36 -10Z','#ff4b3f',3);
  path('M-4 -34 Q-18 -54 -3 -51 Q4 -50 3 -40 Q19 -55 23 -42 Q20 -34 7 -33Z','#8add4a',2.8);
  face(0,0,.82,mood,t);pop()
}
function splat(x,y,s,t){
  place(x,y,s,.14);
  for(let i=0;i<8;i++){
    const a=i*.785;
    place(0,0,1,a);
    oval(0,-69-min(1,t*3)*27,6+i%3,9+i%4,MILK,2.8);pop()
  }
  path('M-27 -45 Q-72 -80 -53 -27 Q-89 -18 -50 2 Q-88 30 -42 34 Q-36 63 -18 42 Q-4 90 8 41 Q45 65 38 24 Q88 29 52 0 Q89 -29 45 -30 Q61 -78 25 -47 Q8 -84 -6 -44 Q-19 -63 -27 -45Z',MILK,4.4);
  for(let k of [-1,1]){oval(k*16,-7,11,14,'white',3.3);dot(k*16+2,-5,5,INK)}
  oval(0,16,8,11,INK);dot(-8,-45,13,RED,3.1);path('M-10 -54 Q-2 -73 9 -67',null,3.6);
  pop()
}
function tableGeometry(){
  const {x,y,w,h}=area,s=panes[0].s;
  return {x:x+w/2,y:y+h/2,s,r:(landscape?w/2-83*s:h/2-94*s)}
}
function atTable(g,q,side=0){
  return landscape?[g.x+g.r*q,g.y+side*g.s]:[g.x+side*g.s,g.y-g.r*q]
}
function tableIntro(game,i,w,h){
  background(i,w,h,game.colors,clock);
  const t=clock;
  for(let j of [-1,1])bolt(j*126,-32+5*sin(t*9),1.45,.37*j);
  game.food(0,-50,1.06,sin(t*7)*.21,t);
  levelBadge(0,-min(h/2-25,177),levelUp||!!pulse);
  shout(game.role?game.role(i):game.call,0,31,37,GOLD,316,-.055);
  txt(game.tell?game.tell(i):game.hint,0,86,22,INK,'Fredoka',325,4,MILK);
  statusBar(i,w,h)
}
function tableBack(game,geo){
  const isPie=game.id==='pie',done=phase==='result',t=clock;
  eachPane((i,w,h)=>{
    const side=i?1:-1,hot=game.hot(i);
    const left=-w/2,top=-h/2;
    rect(left,top,w,h,shade(top,h/2,team[i],i?'#24b9b7':'#fb8c4b'));
    if(isPie)rays(0,0,w+h,17,t*.068,'#ffffff21');
    else {
      place(0,0,1,-.06);
      gingham(left*1.3,top*1.3,w*1.3,h*1.3,27,'#ffffff00','#ffffff29');pop()
    }
    const faceX=landscape?side*(w/2-83):0,faceY=landscape?0:h/2-94;
    const lit=hot&&isPie&&!done;
    if(isPie){
      const zone=.77*geo.r/geo.s;
      if(landscape){
        const start=i?faceX-zone:faceX;
        rect(start,-70,zone,140,lit?'#ffffffa6':'#ffffff36');
        for(let j=-2;j<=2;j++)line(i?faceX-zone:faceX+zone,j*24-6,i?faceX-zone:faceX+zone,j*24+6,4,MILK)
      }else{
        rect(-101,faceY-zone,202,zone,lit?'#ffffffa6':'#ffffff36');
        for(let j=-4;j<=4;j++)line(j*22-6,faceY-zone,j*22+6,faceY-zone,4,MILK)
      }
    }
    if(!landscape){
      box(-w/2+53,h/2-29,82,35,18,INK);star(-w/2+32,h/2-29,11,team[i]);
      txt(eleven()?points[i]+' PTS':points[i]+' / '+duelGoal,-w/2+66,h/2-29,16,MILK,'Titan',46)
    }else{
      box(0,h/2-26,144,32,16,INK);txt(names[i].toUpperCase()+'  '+points[i]+(eleven()?' PTS':' / '+duelGoal),0,h/2-26,17,team[i],'Titan',120)
    }
    const win=roundWin===i,beat=clamp(1-(playTime-game.strokes[i])/.22);
    const sx=faceX+(landscape?-side*beat*11:0),sy=faceY-(landscape?0:beat*11);
    oval(faceX,faceY+58,54,9,'#36204440');
    const mood=done?win?'joy':'dead':isPie?hot?'panic':'mad':'o';
    mascots[i](sx,sy,1.21+beat*.086,.1*sin(t*6+i),t,mood,false,landscape?-side*2:0);
    if(isPie&&done&&!win)splat(sx,sy,1.13*backOut(clamp(elapsed*6))+.01,elapsed);
    if((isPie&&!done)||(done&&win)){
      fist(sx-52,sy+19-35*beat,1.19,-.4);fist(sx+52,sy+19-35*beat,1.19,.4)
    }
    if(!isPie&&!done){
      for(let k of [-1,1]){
        fork(sx+64*k,sy+12-17*beat,.72,k*.42);
        fist(sx+72*k,sy+25-17*beat,1.06,k*.3)
      }
    }
    const text=done?win?'+1 POINT!':isPie?'SPLAT!':'NOODLED!':isPie?hot?'HIT!':'WAIT!':game.extra?'TIE!':'SLURP!';
    const posX=landscape?0:min(w*.5-67,136),posY=landscape?top+47:faceY-28;
    const font=landscape?34:26;
    place(posX,posY,lit?1.09:1,-.098);
    shout(text,0,0,font,lit||done&&win?GOLD:MILK,landscape?300:100);pop();
    if(!done&&!isPie){
      const x=landscape?0:min(w*.5-66,137),y=landscape?h/2-69:faceY+9;
      box(x,y,86,29,15,INK);txt('TAP FAST',x,y,16,MILK,'Lilita',82)
    }
    if(!done&&isPie&&game.flash[i]>playTime){
      const y=landscape?top+96:faceY+12;
      box(posX,y,102,28,14,INK);txt('EARLY!',posX,y,17,MILK,'Lilita')
    }
    if(win&&done){
      for(let j=0;j<12;j++)star(faceX+cos(j*3.23)*118,faceY+sin(j*3.23)*87,6+sin(j+t*12)*3,GOLD,5,.55,1.7,INK,t)
    }
  });
  const gap=landscape?area.w-2*panes[0].w:area.h-2*panes[0].h;
  if(landscape)gingham(geo.x-gap/2,area.y,gap,area.h,14,MILK,'#ff637c70');
  else gingham(area.x,geo.y-gap/2,area.w,gap,14,MILK,'#ff637c70')
}
function tableObject(game){
  const geo=tableGeometry(),done=phase==='result';
  tableBack(game,geo);
  game.drawTable(geo,done);
  if(done)return;
  const [x,y]=atTable(geo,0,landscape?area.h/(2*geo.s)-35:area.w/(2*geo.s)-42);
  place(x,y,geo.s);
  if(!landscape){
    dot(0,0,22,INK);
    for(let k of [-1,1]){
      place(0,0,1,k===1?PI:0);txt(game.counter(),0,9,15,MILK,'Lilita',35);pop()
    }
  }else {dot(0,0,22,INK);txt(game.counter(),0,0,20,GOLD,'Titan',37)}
  pop()
}
function finishTable(side){
  boards[side].finish(true);boards[1-side].finish(false);resolve()
}
function pieFight(){
  return {
    id:'pie',name:'Pie Fight',colors:['#ff95bb','#ec4757'],shared:true,call:'PIE FIGHT!',hint:'Tap when it says HIT!',food:pie,
    q:0,direction:Math.random()<.5?1:-1,pace:1.14,hits:0,strokes:[-9,-9],flash:[-1,-1],
    tune(k){this.pace+=k*.85},
    init(){},
    hot(i){
      const side=i?1:-1;
      return this.direction===side&&this.q*side>.23+this.heat*.085&&playTime>=this.flash[i]
    },
    counter(){return ''+this.hits},
    input(g,e){
      if(!isDown(e))return;
      const i=g.i;
      if(this.hot(i)){
        this.hits++;this.strokes[i]=playTime;
        this.direction*=-1;this.pace=min(5.65,this.pace+.37);
        band.sound('volley',this.hits%8)
      }else if(this.direction===(i?1:-1)&&playTime>this.flash[i]){
        this.flash[i]=playTime+.226;band.sound('bounce')
      }
    },
    step(dt){
      this.q+=dt*this.pace*this.direction;
      if(abs(this.q)>=1){this.q=this.direction;band.sound('splat');finishTable(this.direction===1?0:1)}
    },
    drawTable(geo,done){
      if(done)return;
      const [x,y]=atTable(geo,this.q),s=geo.s;
      for(let i=1;i<=4;i++){
        const [xx,yy]=atTable(geo,this.q-i*this.direction*.075);
        dot(xx,yy,s*(28-5*i),'#fffcdf99')
      }
      const on=this.hot(this.direction===1?1:0);
      if(on)star(x,y,68*s,GOLD,11,.75,2.3*s,INK,clock);
      pie(x,y,s*(.88+.05*sin(clock*13)),clock*this.direction*3.6,clock)
    }
  }
}
function noodleTug(){
  return {
    id:'noodles',name:'Last Bite',colors:['#ffde75','#ffa247'],shared:true,call:'LAST BITE!',hint:'Tap fast to pull it your way',food:meatball,
    q:0,taps:[0,0],strokes:[-9,-9],lead:0,seconds:3.75,extra:false,
    tune(k){this.seconds-=k*1.72},
    init(){},hot(){return false},
    counter(){return this.extra?'!':(max(0,this.seconds-playTime)).toFixed(1)},
    input(g,e){
      if(!isDown(e))return;
      this.taps[g.i]++;this.strokes[g.i]=playTime;this.lead=this.taps[1]-this.taps[0];
      band.sound('slurp',this.taps[g.i]%5)
    },
    step(dt){
      this.q=lerp(this.q,clamp(this.lead/8,-.96,.96),1-Math.exp(-15*dt));
      if(playTime>this.seconds||abs(this.lead)>=8){
        if(this.lead===0){this.extra=true;return}
        band.sound('chomp');finishTable(this.lead>0?1:0)
      }
    },
    drawTable(geo,done){
      const end=done?ease(elapsed*3.9):0,to=roundWin===0?-1:1;
      const q=lerp(this.q,to,end),s=geo.s,t=clock;
      if(end>=1)return;
      const [x,y]=atTable(geo,q);
      for(let side of [-1,1]){
        for(let stroke of [10,6]){
          c.beginPath();
          for(let k=0;k<=40;k++){
            const f=k/40,r=lerp(q,side,f);
            const wave=sin(t*14+f*13)*sin(PI*f)*11;
            const [u,v]=atTable(geo,r,wave);
            c.lineTo(u,v)
          }
          finish(null,stroke*s,stroke===10?INK:GOLD)
        }
      }
      meatball(x,y,1.08*s*(1-end)+.001,sin(t*9)*.16,t);

    }
  }
}
