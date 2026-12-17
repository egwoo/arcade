'use strict';
// A table has the same physics at every aspect ratio. Its long axis points
// toward Frank, regardless of whether the phone is flat or turned sideways.
const BOARD_X=170,BOARD_Y=272;
function fieldLayout(){
  const across=landscape?area.h:area.w,along=landscape?area.w:area.h;
  const s=min(across/360,along/624);
  return {s,cx:area.x+area.w/2,cy:area.y+area.h/2,across:across/s,along:along/s}
}
function fieldPoint(x,y){
  const f=fieldLayout(),dx=(x-f.cx)/f.s,dy=(y-f.cy)/f.s;
  return landscape?[dy,-dx]:[dx,dy]
}
function facePlayer(i){
  c.rotate(landscape?-PI/2:i?PI:0)
}
function nextTable(pool=specialGames){
  if(!tableDeck.length){
    // Put new boards early in the first match. Don't repeat a board at
    // the boundary between two bags, even on a rematch.
    tableDeck=pool.slice();
    for(let j=tableDeck.length-1;j>0;j--){
      const k=floor(Math.random()*(j+1));
      [tableDeck[j],tableDeck[k]]=[tableDeck[k],tableDeck[j]]
    }
    if(!series.some(Boolean)&&roundNo<=3){
      let k=tableDeck.findIndex(g=>g.tv&&g.id!==lastId&&!prefs.cleared.includes(g.id));
      if(k<0)k=tableDeck.findIndex(g=>g.fun&&g.id!==lastId&&!prefs.cleared.includes(g.id));
      if(k<0)k=tableDeck.findIndex(g=>g.field&&g.id!==lastId);
      if(k>=0)tableDeck.push(tableDeck.splice(k,1)[0])
    }
    if(tableDeck.at(-1).id===lastId)tableDeck.unshift(tableDeck.pop())
  }
  return tableDeck.pop().factory()
}
function openTable(game=null){
  if(game)tablePage=tablePack(game);
  tableTour=true;series=[0,0];mode='duel';picked=game;duelGoal=game?3:5;go('ready')
}
let tableReturn='menu',tablePage='tv';
function defaultTablePage(pack){return pack==='weird'||pack==='classic'?'picnic':pack==='fun'?'fun':'tv'}
function tablePack(game){return defaultTablePage(packFor(game))}
function tableMenu(){
  const wide=landscape,{h,bg,full,up}=menuStage(wide);
  const all=specialGames.filter(game=>tablePack(game)===tablePage).sort((a,b)=>Number(b.weird)-Number(a.weird));
  place(0,-up);park(clock,bg,full,h*.614+up,tablePage);pop();
  smallButton('back',tableReturn==='menu'?'Back to title':'Back to practice',wide?-345:-161,38,backIcon,()=>go(tableReturn));
  const x=wide?-214:0;
  shout('TABLE GAMES',x,wide?h*.282:50,wide?34:36,GOLD,wide?281:270,-.05);
  txt('Two players • One board',x,wide?h*.395:91,18,MILK,'Fredoka',275,4);
  const pages=['tv','fun','picnic'],span=(wide?290:349)/pages.length;
  pages.forEach((id,j)=>{
    const tx=x+(j-(pages.length-1)*.5)*span,y=wide?h*.535:139;
    const label=id==='picnic'?'PICNIC':mixes[id].title;
    control('tab-'+id,'Show '+label+' boards',tx,y,span-2,45,()=>{tablePage=id;band.sound('whoosh')});
    box(tx,y+3,span-7,40,20,INK,3);
    box(tx,y,span-7,40,20,tablePage===id?GOLD:MILK,3);
    txt(label,tx,y,16,INK,'Titan',span-17)
  });
  const cols=2,rows=Math.ceil(all.length/cols);
  const gap=wide?min(95,(h-28)/rows):min(132,(h-298)/rows);
  const bw=wide?189:162,bh=min(gap-12,wide?77:109);
  all.forEach((game,j)=>{
    const x=(wide?157:0)+(j%cols-.5)*(bw+13),y=h*.5+(wide?0:27)+(floor(j/cols)-(rows-1)*.5)*gap;
    const key='table-'+game.id,pressed=heldButton===key;
    control(key,game.name,x,y,bw,bh,()=>openTable(game));
    place(x,y+(pressed?3:0));
    capsule(0,0,bw,bh,MILK,pressed,18);
    if(wide){
      place(-62,0,min(.81,(bh-6)/68),sin(clock*3+j)*.09);printArt(game.id,72,72,stickerArt[game.id]);pop();
      txt(game.name.toUpperCase(),26,-2,18,INK,'Titan',118)
    }else{
      place(0,-12,min(1,(bh-22)/65),sin(clock*3+j)*.09);printArt(game.id,72,72,stickerArt[game.id]);pop();
      txt(game.name.toUpperCase(),0,bh/2-19,18,INK,'Titan',bw-15)
    }
    if(prefs.cleared.includes(game.id))star(bw/2-6,-bh/2+6,13,GOLD,5,.53,2.8);
    pop()
  });
  pill('table-shuffle','SHUFFLE ALL',x,wide?h*.755:h-66,wide?244:290,60,GOLD,()=>openTable(),23);
  pop()
}
function renderField(game){
  const f=fieldLayout(),done=phase==='result';
  place(f.cx,f.cy,f.s,landscape?PI/2:0);
  const w=f.across,h=f.along;
  clipBox(0,0,w,h);
  gingham(-w*.5,-h*.5,w,h,19,game.trim||'#734080','#1a173452');
  box(0,4,353,555,24,INK,4);
  box(0,0,349,552,22,MILK,4);
  place(0,0);clipBox(0,0,340,544,18);game.drawField(done);pop();
  for(let i=0;i<2;i++){
    const sign=i?-1:1,won=roundWin===i;
    place(0,sign*(BOARD_Y+(h*.5-BOARD_Y)*.46));facePlayer(i);
    if(landscape){
      box(0,0,33,178,17,INK);txt(names[i][0],0,-64,20,team[i],'Titan');
      if(eleven()){
        txt('RD',0,-14,14,MILK,'Titan');txt(''+roundNo,0,9,20,MILK,'Titan')
      }else for(let k=0;k<duelGoal;k++)star(0,(k-(duelGoal-1)/2)*19,7.8,points[i]>k?team[i]:'#706384');
      txt(points[i]+'',0,64,18,MILK,'Titan')
    }else{
      box(0,0,245,33,17,INK);txt(names[i].toUpperCase(),-77,0,17,team[i],'Titan',70);
      if(eleven())txt(roundTag(),0,0,15,MILK,'Titan',97);
      else for(let k=0;k<duelGoal;k++)star(3+(k-(duelGoal-1)/2)*21,0,9.2,points[i]>k?team[i]:'#706384');
      txt(eleven()?points[i]+' PTS':points[i]+' / '+duelGoal,84,0,16,MILK,'Titan',53)
    }
    pop();
    if(done){
      place(0,sign*(game.resultY||98),min(1,backOut(clamp(elapsed*7))+.01));
      facePlayer(i);
      const text=roundWin<0?'DRAW!':game.resultText?game.resultText(i):won?'+1 POINT!':'MISSED!';
      shout(text,0,0,32,won?GOLD:MILK,landscape?163:290,-.06);
      if(won)twinkles(clock,0,0,landscape?88:119,43,8);
      pop()
    }
  }
  pop()
}
function fieldCue(i,y,label,col=MILK,size=18,maxW=180){
  place(0,(i?-1:1)*y);facePlayer(i);
  box(0,0,maxW,33,17,INK);txt(label,0,-1,size,col,'Titan',maxW-20);
  pop()
}
function fieldDraw(){
  for(const g of boards)g.finish(false);
  resolve()
}
function fieldBurst(x,y,age,col){
  if(age<0||age>.56)return;
  const u=age/.56;
  for(let k=0;k<12;k++){
    const a=k*TAU/12,d=18+(k%2?94:59)*ease(u);
    star(x+d*cos(a),y+d*sin(a),10*(1-u),k%2?MILK:col,5,.55,1.6,INK,u*7+k)
  }
}
function teamPaddle(i,x,y,r,t,hit=false){
  place(x,y,r/34);facePlayer(i);
  oval(1,6,34,32,'#32294a56');
  dot(0,1,34,i?'#20977c':'#ec672a',3.7);
  dot(0,-2,32,team[i],3);
  dot(0,-3,24,MILK,2.6);
  mascots[i](0,-3,.36,.09*sin(t*7),t,hit?'joy':'mad');
  pop()
}
let nextServe=Math.random()<.5?-1:1;

function hockeyPuck(x,y,s,a,t){
  place(x,y,s,a);
  dot(0,3,25,INK,3);
  egg(0,0,.54,0,t,'shock');
  pop()
}
function eggHockey(){
  const sign=nextServe,angle=(Math.random()-.5)*1.42;
  return {
    id:'hockey',name:'Egg Hockey',weird:true,shared:true,field:true,call:'EGG HOCKEY!',
    hint:'Drag your paddle to score',colors:['#24bde2','#59eecc'],trim:'#376fa7',food(x,y,s,a,t){hockeyPuck(x,y,s*1.65,a,t)},
    puck:{x:0,y:0,vx:340*sin(angle),vy:340*cos(angle)*sign,spin:0},pads:[],
    trail:[],goal:76,rad:34,bump:-3,last:0,contacts:0,fast:false,
    tune(k){this.widen=8-3.91*k;this.serve=.88-.29*k},
    init(g){
      if(!g.i)nextServe=-sign;
      const end=g.i?-1:1;
      this.pads[g.i]={x:0,y:end*187,tx:0,ty:end*187,hit:-2}
    },
    input(g,e,x,y){
      if(e!=='down'&&e!=='move')return;
      const pad=this.pads[g.i],sign=g.i?-1:1;
      pad.tx=clamp(x,-BOARD_X+this.rad+2,BOARD_X-this.rad-2);
      pad.ty=sign*clamp(y*sign-12,this.rad+9,BOARD_Y-this.rad-5)
    },
    resultText(i){return roundWin===i?'GOOOAL!':'SCRAMBLED!'},
    contact(x,y,which){
      this.bx=x;this.by=y;this.bump=playTime;
      if(which!==null){
        this.contacts++;this.last=playTime;this.pads[which].hit=playTime;
        band.sound('smack',this.contacts%5)
      }else band.sound('rail')
    },
    step(dt){
      if(playTime>this.widen&&!this.fast){this.fast=true;band.sound('speed')}
      this.goal=76+clamp((playTime-this.widen)/5)*76;
      this.rad=34-4*this.heat-clamp((playTime-this.widen)/4)*11;
      const steps=Math.ceil(dt*220),h=dt/steps,b=this.puck,r=22;
      for(let n=0;n<steps;n++){
        // Resolve the puck in small steps, including each paddle's own velocity.
        if(playTime>this.serve){
          b.x+=h*b.vx;b.y+=h*b.vy;b.spin+=h*(b.vx*.011+1.1);
          if(abs(b.x)>BOARD_X-r){
            b.x=Math.sign(b.x)*(BOARD_X-r);b.vx=-Math.sign(b.x)*abs(b.vx);
            this.contact(b.x,b.y,null)
          }
          if(abs(b.y)>BOARD_Y-r&&abs(b.x)>this.goal-5){
            b.y=Math.sign(b.y)*(BOARD_Y-r);
            b.vy=-Math.sign(b.y)*abs(b.vy);
            this.contact(b.x,b.y,null)
          }
          if(abs(b.y)>BOARD_Y+4){band.sound('stadium');finishTable(b.y>0?1:0);return}
        }
        for(let i=0;i<2;i++){
          const p=this.pads[i],ux=p.tx-p.x,uy=p.ty-p.y;
          const dist=hypot(ux,uy),fraction=min(1,h*1340/(dist||1));
          const vx=ux*fraction/h,vy=uy*fraction/h;
          p.x+=ux*fraction;p.y+=uy*fraction;
          if(playTime<=this.serve)continue;
          const dx=b.x-p.x,dy=b.y-p.y,d=hypot(dx,dy);
          if(d>=r+this.rad)continue;
          const nx=d?dx/d:0,ny=d?dy/d:i?-1:1;
          const impact=(b.vx-vx)*nx+(b.vy-vy)*ny;
          b.x=p.x+nx*(r+this.rad+.1);b.y=p.y+ny*(r+this.rad+.1);
          if(impact<0){
            b.vx-=1.98*impact*nx;b.vy-=1.98*impact*ny;
            b.vx+=vx*.081+nx*26;b.vy+=vy*.081+ny*26;
            this.contact(b.x,b.y,i)
          }
        }
        if(playTime<=this.serve)continue;
        // Keep glancing shots in play, and open the goals in a long rally.
        const speed=hypot(b.vx,b.vy)||1;
        const goalSpeed=clamp(speed,334+162*this.heat+min(185,playTime*11),this.fast?887:746);
        b.vx*=goalSpeed/speed;b.vy*=goalSpeed/speed;
        if(abs(b.vy)<96)b.vy=(Math.sign(b.vy)||sign)*96;
        if(playTime-this.last>2.8){
          b.vx+=cos(6*playTime)*94;b.vy+=Math.sign(b.vy)*45;this.last=playTime
        }
      }
      this.trail.unshift({x:b.x,y:b.y});
      if(this.trail.length>8)this.trail.pop()
    },
    drawField(done){
      const t=clock,b=this.puck;
      rect(-170,-272,340,544,shade(-272,272,'#71f5ea','#9feafe'));
      for(let i=-6;i<8;i++){
        place(0,44*i,1,-.42);rect(-360,-8,720,17,'#ffffff1e');pop()
      }
      for(let s of [-1,1]){
        place(0,0,1,0,s);
        dot(0,268,112,'#ffffff42',4,'#348abb');
        ringStroke(0,266,77,-PI,PI,3.4,'#54aece');
        line(-170,110,170,110,4,'#298fab80');
        for(const k of [-1,1]){
          dot(k*104,141,19,null,3.3,'#298fab9c');
          dot(k*104,141,5,'#3699ad9c')
        }
        const goal=this.goal;
        rect(-goal,251,goal*2,39,INK);
        for(let j=-6;j<7;j++)line(goal*j/7,252,goal*j/7,273,2,'#fffffe6b');
        for(let j=0;j<3;j++)line(-goal,253+8*j,goal,253+8*j,2,'#fffffe6b');
        for(let k of [-1,1]){
          line(goal*k,254,goal*k,276,13,INK);
          line(goal*k,254,goal*k,276,7,RED)
        }
        for(let k of [-1,1])box(k*(goal+170)/2,265,170-goal-9,12,5,s>0?GOLD:MINT,2.5);
        pop()
      }
      line(-170,0,170,0,5,'#ee5476');
      dot(0,0,60,'#dcfffe',5,'#ee5476');dot(0,0,50,'#89dcf2',3,'#60b5e0');
      for(let k of [-1,1])fork(k*11,0,.7,.69*k);
      for(let i=0;i<2;i++){
        const p=this.pads[i],hit=playTime-p.hit<.16;
        teamPaddle(i,p.x,p.y,this.rad+(hit?2:0),t,hit);
        if(playTime<this.serve&&!done)fieldCue(i,101,'DRAG!',team[i],19,landscape?94:114)
      }
      if(!done){
        for(const [j,p] of this.trail.entries())dot(p.x,p.y,18-j*2,'#ffffff75');
        hockeyPuck(b.x,b.y,1,b.spin,t);
        if(playTime-this.bump<.29)fieldBurst(this.bx,this.by,(playTime-this.bump)*2,GOLD);
        if(playTime>this.widen&&playTime<this.widen+.68)for(let i=0;i<2;i++)fieldCue(i,75,'WIDE OPEN!',GOLD,15,142)
      }else{
        const s=b.y>0?1:-1;
        fieldBurst(b.x,240*s,elapsed,GOLD);
        splat(b.x,226*s,.68*backOut(clamp(elapsed*5)),elapsed)
      }
    }
  }
}

function football(x,y,r,a){
  place(x,y,r/30,a);
  dot(0,0,30,'#b4d5ed',4.5);dot(-2,-3,27,MILK);
  for(let i=0;i<5;i++){
    place(0,0,1,i*TAU/5);
    line(0,-9,0,-23,2.5);
    path('M-12 -27 L-6 -21 H6 L12 -27 Q0 -32 -12 -27Z',INK,1.6);pop()
  }
  star(0,0,12,INK,5,.81);oval(-14,-13,6,3,'#ffffffbf',0,INK,-.62);pop()
}
function goalie(x,y,i,velocity,celebrate=false,beaten=false){
  place(x,y,.82);facePlayer(i);
  const a=clamp(velocity/1510,-.34,.34),t=clock;
  place(0,0,1,a);
  const reach=celebrate?6:0;
  for(let k of [-1,1]){
    line(k*17,2,k*37,-3-reach,10);
    fist(k*38,-5-reach,1.05,k*.38)
  }
  spaceCow(0,-1,.57,.04*sin(t*6),t,celebrate?'joy':beaten?'shock':'mad');
  box(0,-19,42,8,4,team[i],2.6);
  pop();pop()
}
// Change ends every kick, including rematches and visits from the table shuffle.
let nextStriker=Math.random()<.5?0:1;
function shootout(){
  // A keeper who reads the kick from center can cover either post. Committing
  // to one corner leaves the other open, even with an instant change of mind.
  const flightTime=.26,keeperSpeed=490,reach=44;
  return {
    id:'kick',name:'Moo Cup',weird:true,shared:true,field:true,call:'MOO CUP!',
    hint:'Slide to aim • Lift to kick',rule:'Kick or save • Swap each turn',colors:['#55dc9a','#0ea798'],trim:'#257160',
    food(x,y,s,a,t){spaceCow(x-18*s,y,s,0,t,'mad');football(x+37*s,y+15*s,24*s,a)},
    seek:0,keepX:0,keepTime:0,vel:0,aim:0,held:false,shot:null,saved:false,timedOut:false,limit:4.5,
    init(g){if(!g.i){this.kicker=nextStriker;nextStriker=1-nextStriker;this.side=this.kicker===0?1:-1}},
    tune(k){this.limit-=2.25*k},
    role(i){return i===this.kicker?'KICK!':'SAVE!'},
    tell(i){return i===this.kicker?'Slide to aim • Lift to kick':'Read the kick • Slide early'},
    input(g,e,x){
      if(g.i!==this.kicker){
        if(e==='down'||e==='move'){
          this.slideTo(g.contactTime??playTime);
          this.seek=clamp(x,-118,118)
        }
        return
      }
      if(this.shot!==null)return;
      if(e==='cancel'){this.held=false;return}
      if(e==='down')this.held=true;
      if(!this.held)return;
      this.aim=clamp(x,-135,135);
      if(e==='up'){
        this.held=false;this.shot=g.contactTime??playTime;band.sound('kick')
      }
    },
    progress(){return this.shot===null?0:clamp((playTime-this.shot)/flightTime)},
    resultText(i){
      if(this.timedOut)return i===this.kicker?'TOO LATE!':'FREE POINT!';
      return this.saved?(i===this.kicker?'DENIED!':'BIG SAVE!'):(i===this.kicker?'GOOOAL!':'SO CLOSE!')
    },
    // Integrate up to each touch and stop at impact. A late swipe must not
    // get a whole frame of extra movement, especially on a slower phone.
    slideTo(time){
      const until=this.shot===null?time:min(time,this.shot+flightTime);
      const dt=until-this.keepTime;
      if(dt<=0)return;
      this.keepTime=until;
      this.vel=clamp((this.seek-this.keepX)/dt,-keeperSpeed,keeperSpeed);
      this.keepX+=this.vel*dt
    },
    step(){
      this.slideTo(playTime);
      if(this.shot===null){
        if(playTime>=this.limit){this.timedOut=true;band.sound('whistle');finishTable(1-this.kicker)}
        return
      }
      if(this.progress()>=1){
        this.saved=abs(this.aim-this.keepX)<reach;
        band.sound(this.saved?'moo':'stadium');
        finishTable(this.saved?1-this.kicker:this.kicker)
      }
    },
    drawField(done){
      const t=clock,s=this.side,flight=this.progress();
      const goal=done&&!this.saved&&!this.timedOut,after=done?elapsed:0;
      for(let i=0;i<10;i++)rect(-170,-272+54.4*i,340,55,i%2?'#47cf83':'#40bf86');
      for(let k of [-1,1]){
        line(k*154,-269,k*154,269,4,MILK);
        box(0,k*208,274,116,3,null,4,MILK);
        dot(0,k*109,5,MILK);box(0,k*230,169,72,3,null,4,MILK)
      }
      dot(0,0,63,null,4,MILK);dot(0,0,6,MILK);
      line(-154,0,154,0,4,MILK);
      place(0,-s*240,1,0,-s);
      rect(-145,-31,290,63,'#194c60ac');
      for(let i=-7;i<=7;i++)line(i*19,-31,i*19,31,2.4,'#fffc');
      for(let j=-1;j<=1;j++)line(-146,j*15,146,j*15,2.5,'#fffc');
      for(let k of [-1,1]){
        line(146*k,-32,146*k,32,14);
        line(146*k,-32,146*k,32,7,MILK);
        for(let j=-1;j<2;j++)line(146*k,20*j-4,146*k,20*j+3,7,RED)
      }
      pop();
      const start=119,end=-190;
      if(!done&&this.shot===null){
        if(this.held){
          // Only show the direction beside the striker. No marker over the
          // keeper's goal to follow while the striker is lining up a fake.
          const a=Math.atan2(s*(end-start),this.aim);
          place(0,s*start,1,a);
          const len=70+3*sin(t*9);
          line(24,0,len-6,0,10,INK);line(24,0,len-6,0,5,GOLD);
          arrow(len,0,.96,0,GOLD);pop()
        }
        if(!this.held&&playTime<2.24){
          for(let i=0;i<2;i++){
            const kick=i===this.kicker;
            place(landscape?(kick?121:-94):0,0);
            fieldCue(i,landscape?68:kick?50:99,kick?'AIM & LIFT':'SLIDE!',team[i],16,landscape?111:130);
            pop()
          }
        }
        const u=1-clamp(playTime/this.limit);
        place(0,landscape?0:-s*52);
        box(0,0,140,14,7,INK);box((u-1)*66,0,132*u,8,4,u>.28?GOLD:RED);pop();
        if(!this.held)for(let k of [-1,1])arrow((64+7*sin(t*6))*k,s*119,1.05,k===1?0:PI,GOLD)
      }
      place(0,s*(199-22*sin(flight*PI)));facePlayer(this.kicker);
      mascots[this.kicker](0,0,.75,sin(t*5)*.05+flight*.09,t,done?goal?'joy':'panic':'mad');
      const flex=sin(flight*PI);
      if(landscape){
        line(s*12,22,s*(36+27*flex),21-15*flex,6);
        sneaker(s*(36+27*flex),21-15*flex,s,-s*.48)
      }else{
        line(18,0,42,-18-41*flex,7);
        sneaker(42,-18-41*flex,1,-1.44-flex*.43)
      }
      pop();
      goalie(this.keepX,-s*188,1-this.kicker,this.vel,this.saved,goal);
      const x=this.aim*flight,y=s*(lerp(start,end,flight)+(this.saved?87:goal?-53:0)*ease(after*7));
      if(this.shot!==null&&after<.1){
        for(let i=1;i<=4;i++){
          const k=clamp(flight-i*.045);
          dot(this.aim*k,s*lerp(start,end,k),(11-i*1.6)*(1-after*10),'#fff9db7c')
        }
      }
      dot(x+4,y+8,18,'#10383835');football(x,y,21+5*sin(flight*PI),flight*8+after*5);
      if(done&&!this.timedOut)fieldBurst(this.aim,s*end,after,team[roundWin])
    }
  }
}
