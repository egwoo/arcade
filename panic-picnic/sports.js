'use strict';
// Pay-per-view sports the laws of nature haven't caught up with.
const sportArt={};
function cattleShip(x,y,s,a,t,i,grab=false){
  place(x,y,s,a);
  oval(0,-11,36,35,'#b2f2ff',4);
  oval(0,-12,28,22,i?'#a092ff':'#9bef81',3);
  for(let k of [-1,1]){
    oval(k*11,-12,7,11,INK,0,INK,k*.44);
    dot(k*11-2,-16,2.7,'#fff')
  }
  oval(0,15,36,20,'#5c508e',4);
  oval(0,6,62,20,team[i],4);
  oval(0,21,24,7,grab?MILK:INK,3);
  for(let j=-2;j<=2;j++)dot(j*25,7-1.5*j*j,5.5,sin(t*12+j)>0?RED:MILK,2.4);
  pop()
}
sportArt.beam=()=>{
  cattleShip(0,-9,.543,.15,0,1,true);
  spaceCow(-3,16,.346,.17,0,'shock')
};
function cowBeam(){
  const limit=9.3;
  return {
    id:'beam',name:'Cowspiracy',shared:true,field:true,call:'BEAM UP 3!',
    hint:'Slide under cows • Lift to grab',rule:'Cows score one, pigs score two',
    trim:'#423275',colors:['#533884','#7653d9'],resultY:113,
    food(x,y,s,a,t){
      cattleShip(x,y-17*s,.82*s,a,t,0,true);
      spaceCow(x-4*s,y+33*s,.49*s,a+.08*sin(t*3),t,'shock')
    },
    herd:[],ships:[],time:limit,
    init(g){
      const dir=g.rand()<.5?1:-1;
      this.ships[g.i]={x:0,hit:-1,miss:-1,down:false,score:0,attempt:null,cow:null};
      if(g.i)return;
      this.time=limit-this.heat*1.7;
      const rare=floor(g.rand()*3);
      for(let n=0;n<6;n++){
        this.herd.push({x:n*91-228,y:0,v:dir*(87+43*this.heat),j:n,pig:n===rare+1,next:0})
      }
    },
    input(g,e,x){
      const a=this.ships[g.i];
      if(e==='cancel'){a.down=false;return}
      if(isDown(e))a.down=true;
      if(!a.down||a.attempt!==null)return;
      a.x=clamp(x,-147,147);
      if(e==='up'){
        a.down=false;
        if(playTime-max(a.miss,a.hit)>.47)a.attempt=g.contactTime??playTime
      }
    },
    under(x){return this.herd.find(o=>o.next<=playTime&&abs(o.x-x)<34-this.heat*4)},
    step(dt){
      // Take both readings before removing any animal from the belt.
      const shots=this.ships.map(a=>a.attempt===null?null:this.under(a.x));
      for(const [i,a] of this.ships.entries()){
        if(a.attempt===null)continue;
        const target=shots[i];a.attempt=null;
        if(target){
          a.score+=target.pig?2:1;a.hit=playTime;a.cow={...target};target.next=playTime+.93;
          band.sound('tractor',i)
        }else{a.miss=playTime;band.sound('zap')}
      }
      const [a,b]=this.ships;
      if(a.score>=3||b.score>=3||playTime>=this.time){
        if(a.score===b.score)fieldDraw();else finishTable(a.score>b.score?0:1);
        return
      }
      for(const o of this.herd){
        o.x+=o.v*dt;if(abs(o.x)>273)o.x-=Math.sign(o.x)*546;
        o.y=13*sin(playTime*4+o.j)
      }
    },
    resultText(i){return i===roundWin?'MOO-FO!':'OUT OF ORBIT!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,shade(-272,272,'#51318a','#251c5f'));
      for(let j=0;j<73;j++)spark(171*cos(j*453),271*sin(j*115),2+4*wave(t+j,.8),j%3?'#fff8':GOLD,j);
      rect(-170,-51,340,102,'#8486e680');
      for(let k of [-1,1])line(-170,k*51,170,k*51,3,'#dbd9ff94');
      for(const [i,a] of this.ships.entries()){
        const k=i?-1:1,age=at-a.hit,captured=age<.47,lock=this.under(a.x);
        const y=k*186,ready=at-max(a.hit,a.miss)>.47;
        if(!done&&(a.down||captured)){
          place(a.x,y,1,0,k);alpha(.65);
          path('M-6 -6 L-38 -214 L38 -214 L6 -6Z',captured||lock?team[i]:'#cab3fa80');
          for(let j=0;j<4;j++)oval(0,-171+((t*155+j*39)%156),21,6,null,3,MILK);pop()
        }
        if(!done&&a.down&&ready&&lock)dot(lock.x,lock.y,37,null,4,team[i]);
        if(captured&&a.cow){
          const p=ease(age/.47),o=a.cow;
          (o.pig?piglet:spaceCow)(lerp(o.x,a.x,p),lerp(o.y,y,p),.57-.38*p,p*TAU,t,'shock')
        }
        fieldPlayer(i,a.x,y,()=>cattleShip(0,0,.84,.06*sin(t*9),t,i,a.down||captured));
        fieldPlayer(i,0,k*247,()=>{
          if(landscape)txt(a.score+' / 3',0,0,18,team[i],'Titan',66,3);
          else for(let j=0;j<3;j++)star((j-1)*32,0,14,j<a.score?team[i]:'#7964af',5,.53,2)
        });
        if(!done&&at-a.miss<.42)fieldCue(i,100,'MISS!',RED,17,89);
        else if(!done&&playTime<1.71&&!a.down)fieldCue(i,103,'LIFT TO GRAB',team[i],16,landscape?114:163)
      }
      for(const o of this.herd){
        if(o.next>playTime||abs(o.x)>206)continue;
        const s=.594*clamp((playTime-o.next)*6+.055);
        if(o.pig){piglet(o.x,o.y,s,.1*sin(t*8),t,'joy',true);crown(o.x,o.y-28,.39,-.18)}
        else spaceCow(o.x,o.y,s,.1*sin(t*9+o.j),t,'shock')
      }
    }
  }
}

function pocketPlanet(x,y,s,a,t,i,mood){
  place(x,y,s,a);
  dot(0,0,36,team[i],4.2);
  place(0,0);c.beginPath();c.arc(0,0,34,0,TAU);c.clip();
  for(let j=-1;j<=1;j++)oval(8+10*sin(t*.61+j*88),j*28-9,24,8,i?'#008ead58':'#ef63247a',0,INK,.16);
  face(0,-2,.87,mood,t);pop();
  path('M-35 -9 C-84 -7 -39 20 16 19 Q59 20 37 6 L35 -1 C88 28 20 37 -32 21 Q-74 6 -38 -15Z',i?'#fb8ee8':'#ff77a3',3.4);
  dot(-15,-23,5,MILK);pop()
}
sportArt.pool=()=>pocketPlanet(0,-1,.6,-.37,0,0,'grin');
function planetPool(){
  const limit=10.6;
  return {
    id:'pool',name:'Planet Pool',field:true,shared:true,call:'SINK TWO!',
    hint:'Flick your planet into the hole',rule:'Swipe anywhere on your side to putt',
    trim:'#342254',colors:['#5364cd','#81397b'],resultY:106,
    planets:[],pocket:0,bump:-1,change:-1,
    food(x,y,s,a,t){pocketPlanet(x,y,s,a-.17,t,1,'grin')},
    init(g){
      this.pocket=(g.rand()<.5?1:-1)*69;
      this.radius=32-this.heat*7;
      this.planets[g.i]={x:0,y:g.i?-191:191,vx:0,vy:0,score:0,last:-1,drag:null,hit:-1,sunk:-1}
    },
    input(g,e,x,y){
      const p=this.planets[g.i];
      if(e==='cancel'){p.drag=null;return}
      if(isDown(e))p.drag={x,y,dx:0,dy:0};
      if(!p.drag)return;
      const d=p.drag;
      d.dx=x-d.x;d.dy=y-d.y;
      if(e!=='up')return;
      p.drag=null;
      const r=hypot(d.dx,d.dy);
      if(r<14||playTime-p.last<.16||playTime-p.sunk<.42)return;
      const speed=clamp(7*r,180,655);
      p.vx=speed*d.dx/r;p.vy=speed*d.dy/r;p.last=playTime;
      band.sound('putt')
    },
    step(dt){
      const [a,b]=this.planets;
      const n=Math.ceil(dt*180),h=dt/n,drag=Math.exp(-1.94*h);
      for(let j=0;j<n;j++){
        for(const p of this.planets){
          p.x+=h*p.vx;p.y+=h*p.vy;p.vx*=drag;p.vy*=drag;
          if(abs(p.x)>146){p.x=Math.sign(p.x)*146;p.vx*=-.83;if(abs(p.vx)>83)band.sound('rail')}
          if(abs(p.y)>238){p.y=Math.sign(p.y)*238;p.vy*=-.83;if(abs(p.vy)>83)band.sound('rail')}
        }
        const dx=b.x-a.x,dy=b.y-a.y,r=hypot(dx,dy)||.001;
        if(r<42){
          const ux=dx/r,uy=dy/r,d=(42-r)/2;
          a.x-=ux*d;a.y-=uy*d;b.x+=ux*d;b.y+=uy*d;
          const dot=(a.vx-b.vx)*ux+(a.vy-b.vy)*uy;
          if(dot>0){
            a.vx-=.93*dot*ux;a.vy-=.93*dot*uy;b.vx+=.93*dot*ux;b.vy+=.93*dot*uy;
            if(dot>70){this.bump=playTime;band.sound('clack')}
          }
        }
        if(playTime-this.change<.44)continue;
        const scored=this.planets.filter(p=>hypot(p.x-this.pocket,p.y)<=this.radius);
        if(!scored.length)continue;
        for(const p of scored){
          p.score++;p.sunk=playTime;p.hit=this.pocket;p.x=0;p.y=p===a?191:-191;p.vx=p.vy=0;p.drag=null
        }
        this.pocket=-this.pocket;this.change=playTime;band.sound('wormhole');
        if(max(a.score,b.score)>=2)break
      }
      if(max(a.score,b.score)>=2||playTime>=limit){
        if(a.score===b.score)fieldDraw();else finishTable(a.score>b.score?0:1)
      }
    },
    resultText(i){return i===roundWin?'HOLE IN SPACE!':'LOST IN SPACE!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,shade(-272,272,'#382254','#223687'));
      for(let j=0;j<82;j++)spark(163*cos(17*j),272*sin(j*176),2+wave(t+j)*3,'#fff8',t+j);
      for(let k of [-1,1]){
        line(k*164,-261,k*164,261,9,'#c06dec');
        line(-158,k*260,158,k*260,8,'#c06dec')
      }
      const size=ease((at-this.change)*2.28);
      place(this.pocket,0,max(.02,size),-t*2.1);
      for(let j=0;j<4;j++){
        place(0,0,1,j*PI/2);
        path('M-22 16 C-53 -9 -29 -52 21 -43 Q-15 -43 -22 -18Z',j%2?'#ff89bb':'#90dafa');pop()
      }
      dot(0,0,this.radius,'#0d092a',4,MILK);dot(0,0,this.radius-6,null,3,'#7b72e4');
      for(let j=0;j<6;j++)spark(38*cos(j*PI/3),38*sin(j*PI/3),6,GOLD);
      pop();
      for(const [i,p] of this.planets.entries()){
        const k=i?-1:1,z=clamp((at-p.sunk)/.43),v=hypot(p.vx,p.vy);
        fieldPlayer(i,0,k*235,()=>{
          for(let j=0;j<2;j++)star((j-.5)*26,0,11,j<p.score?team[i]:'#786d9c',5,.59,2.4)
        });
        if(!done&&p.last<0&&playTime<1.43)fieldCue(i,106,'FLICK!',team[i],17,90);
        if(p.drag){
          const {dx,dy}=p.drag,d=hypot(dx,dy);
          if(d>13){
            const a=atan2(dy,dx);
            for(let j=0;j<7;j++)dot(p.x+(35+j*12)*cos(a),p.y+(35+j*12)*sin(a),4,team[i],1.8);
            arrow(p.x+119*cos(a),p.y+119*sin(a),.87,a,team[i])
          }
        }
        if(v>40)for(let j=1;j<=4;j++)dot(p.x-p.vx/v*9*j,p.y-p.vy/v*9*j,16-j*3,team[i]+'94');
        fieldPlayer(i,p.x,p.y,()=>pocketPlanet(0,0,.55*z,-p.vx*.0013-.12,t,i,v>80?'shock':done&&roundWin===i?'joy':'grin'));
        if(z<1){
          pocketPlanet(p.hit,0,.57*(1-z),z*8,t,i,'joy');fieldBurst(p.hit,0,at-p.sunk,team[i])
        }
      }
      place(-this.pocket,0,.88);duelClock(limit-playTime,limit);pop()
    }
  }
}
