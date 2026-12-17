'use strict';
// After dark, the station hands the controls to the audience.
function rodentRacer(x,y,s,a,t,i,spin=false){
  place(x,y,s,a);
  for(let k of [-1,1])for(let j of [-1,1]){
    box(k*26,j*24,15,22,5,INK);
    line(k*26-3,j*24,k*26+3,j*24,3,'#837b8b')
  }
  box(0,0,49,78,15,team[i],4);
  box(0,-31,39,13,6,MILK,3);
  box(0,34,68,12,4,team[i],4);
  oval(0,0,21,25,INK);
  for(let k of [-1,1]){dot(k*18,-16,10,'#f19864',3.4);dot(k*18,-16,5,'#ffadc2')}
  dot(0,0,23,'#f9a463',3.2);oval(0,9,20,12,MILK);
  face(0,0,.598,spin?'dead':'mad',t);oval(0,3,4,2.7,INK);pop()
}
sportArt.race=()=>rodentRacer(0,0,.714,.51,0,1);
function hotRodents(){
  // Distance is measured along a straight and a semicircle, repeated twice.
  // Offset by half a lap so each driver sees the same bend at the same time.
  const r=107,straight=236,half=straight+PI*r,lap=half*2,finishAt=lap*1.5;
  const liftAt=straight-85,accelerateAt=half-43;
  function position(d,i){
    const u=d%half,k=(floor(d/half)+i)%2?-1:1,a=(u-straight)/r;
    if(u<straight)return {x:r*k,y:(straight/2-u)*k,a:k<0?PI:0};
    return {x:cos(a)*r*k,y:(-straight/2-sin(a)*r)*k,a:(k<0?PI:0)-a}
  }
  return {
    id:'race',name:'Hot Rodents',shared:true,field:true,call:'RACE!',
    hint:'Hold on green • Lift for red',rule:'Lift in the bends to avoid a spin',
    trim:'#234560',colors:['#3bca7b','#2d8aa5'],resultY:112,drivers:[],
    food(x,y,s,a,t){rodentRacer(x,y,s,a+.19,t,0)},
    init(g){this.drivers[g.i]={d:0,v:0,held:false,spin:-2,corner:-1,pressed:false}},
    input(g,e){
      const p=this.drivers[g.i];
      p.held=e==='down'||e==='move';
      if(p.held&&!p.pressed){p.pressed=true;band.sound('engine')}
    },
    step(dt){
      for(const o of this.drivers){
        const u=o.d%half,turn=floor(o.d/half);
        if(playTime-o.spin<.54)continue;
        if(o.held&&u>straight+86&&u<accelerateAt-9&&turn!==o.corner){
          o.spin=playTime;o.corner=turn;o.v=34;band.sound('skid');continue
        }
        const bend=u>=liftAt&&u<accelerateAt;
        const goal=!o.pressed?0:bend&&o.corner===turn?176:o.held?461+this.heat*57:bend?272+this.heat*34:94;
        o.v=lerp(o.v,goal,1-Math.exp(-dt*(bend?12:7)));
        o.d+=dt*o.v
      }
      const [a,b]=this.drivers;
      if(max(a.d,b.d)>=finishAt||playTime>=10.8){
        if(abs(a.d-b.d)<4)fieldDraw();else finishTable(a.d>b.d?0:1)
      }
    },
    resultText(i){return roundWin===i?'VROOM VROOM!':'PIT STOP!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,'#309965');
      for(let j=0;j<16;j++)rect(-170,-272+j*34,340,15,'#1169433b');
      for(const [w,color] of [[94,INK],[86,MILK],[72,'#504c69']]){
        for(let k of [-1,1]){
          line(r*k,-118,r*k,118,w,color);
          ringStroke(0,k*118,r,k>0?0:PI,PI,w,color)
        }
      }
      for(let j=0;j<80;j++){
        const p=position(j*lap/80,0);
        place(p.x,p.y,1,p.a);
        line(0,-3.5,0,3.5,3.3,'#a8a6b7');
        for(let k of [-1,1])box(k*31,0,8,15,1,(j%40<11||j%40>36)?'#63f69a':'#ff697d');
        pop()
      }
      for(const [i,o] of this.drivers.entries()){
        const k=i?-1:1,u=o.d%half,spinning=at-o.spin<.54;
        for(let m=-2;m<=2;m++)for(let n=0;n<2;n++){
          box(k*(r+m*12),k*(112+n*12),12,12,0,(m+n)%2?INK:MILK)
        }
        const p=position(o.d,i);
        const brake=u>=liftAt&&u<accelerateAt;
        if(o.held&&!spinning&&!done)for(let j=1;j<5;j++){
          const tail=position(max(0,o.d-9*j),i);
          dot(tail.x,tail.y,9-j,'#fff9')
        }
        place(p.x,p.y,1,p.a);place(0,0,1,spinning?clamp((at-o.spin)/.54)*TAU*1.32:0);
        rodentRacer(0,0,.72,0,t,i,spinning);pop();pop();
        if(spinning)fieldBurst(p.x,p.y,at-o.spin,RED);
        if(!done){
          fieldPlayer(i,0,k*81,()=>{
            box(0,0,landscape?106:111,64,17,INK,3);
            const color=spinning?GOLD:brake?RED:'#75fb9f';
            box(0,-9,96,35,11,color);
            txt(spinning?'SPIN!':brake?'LIFT!':'HOLD!',0,-10,20,INK,'Titan',83);
            box(0,19,90,8,4,'#5e516e');
            const w=90*clamp(o.d/finishAt);if(w>0)box(-45+w/2,19,w,8,4,team[i])
          })
        }
      }
      dot(0,0,23,INK,3,MILK);bolt(0,-2,.69,.11)
    }
  }
}

function tapeDeck(x,y,s,a,t){
  place(x,y,s,a);
  box(0,4,108,72,13,'#342447',4);box(0,0,106,71,12,RED,4);
  box(0,-8,91,42,7,MILK,3);box(0,-7,66,24,13,'#653871',3);
  for(let k of [-1,1]){
    place(k*22,-7,1,t*5);dot(0,0,12,INK);
    star(0,0,9,MILK,6,.67);dot(0,0,4,INK);pop()
  }
  path('M-38 34 L-28 18 H28 L38 34Z',GOLD,3);
  for(let k of [-1,1])dot(k*19,27,4,INK);pop()
}
function bandMate(x,y,s,a,t,j,active=false){
  place(x,y,s,a);
  const col=['#ff697c',GOLD,SKY][j];
  if(!j)dot(0,0,31,col,3.4);
  if(j===1)star(0,0,37,col,6,.766,4);
  if(j===2)box(0,0,57,56,10,col,4);
  face(0,0,.78,active?'o':'grin',t);
  if(active)musicNote(23,-26,.6,.18,MILK);pop()
}
sportArt.tape=()=>tapeDeck(0,0,.52,-.26,0);
function tapeSwap(){
  return {
    id:'tape',name:'Mix Tape',shared:true,field:true,waitForGo:true,call:'MAKE A TUNE!',
    hint:'Tap a sequence • Then swap!',rule:'Make a tune for your opponent to copy',
    trim:'#742982',colors:['#ea568e','#7337b1'],resultY:106,
    food(x,y,s,a,t){tapeDeck(x,y,s,a,t)},
    phase:0,since:0,players:[],first:Infinity,
    init(g){
      this.length=this.heat>.55?4:3;
      this.players[g.i]={song:[],n:0,hit:-1,j:-1,stun:-1,done:Infinity};
      if(g.i===0)this.extra=Array.from({length:this.length},()=>floor(g.rand()*3))
    },
    input(g,e,x,y){
      if(e!=='down'||abs(y)<142||this.phase===1)return;
      const p=this.players[g.i],j=clamp(round(x/105)+1,0,2);
      if(this.phase===0){
        if(p.song.length===this.length)return;
        p.song.push(j)
      }else{
        if(playTime<p.stun||p.n>=this.length)return;
        if(j!==this.players[1-g.i].song[p.n]){p.stun=playTime+.36;band.sound('oops');return}
        p.n++;
        if(p.n===this.length){p.done=g.contactTime??playTime;this.first=min(this.first,p.done)}
      }
      p.j=j;p.hit=playTime;band.sound(g.i?'reed':'keys',j)
    },
    step(){
      const [a,b]=this.players;
      if(!this.phase){
        if(playTime<3.14&&this.players.some(p=>p.song.length<this.length))return;
        // Fill unused slots with the same notes for both players.
        for(const p of this.players)p.song.push(...this.extra.slice(p.song.length));
        this.since=playTime;this.phase=1;band.sound('rewind')
      }else if(this.phase===1){
        if(playTime-this.since<1.55-.21*this.heat)return;
        this.since=playTime;this.phase=2;band.sound('go')
      }else if(playTime>=min(this.first+.066,this.since+3.8)){
        if(a.n===b.n&&(a.done===b.done||abs(a.done-b.done)<.048))fieldDraw();
        else finishTable(a.n===b.n?Number(a.done>b.done):Number(a.n<b.n))
      }
    },
    resultText(i){return roundWin===i?'ENCORE!':'OFF KEY!'},
    drawField(done){
      const t=clock,age=playTime-this.since,swap=this.phase===1;
      rect(-170,-272,340,544,shade(-272,272,'#48276e','#a13782'));
      for(let j=0;j<35;j++){
        const x=sin(j*619)*160,y=242*cos(j*278);
        musicNote(x,y+sin(t*3+j)*7,.46,.26*sin(t*2+j),'#fff4')
      }
      for(const [i,p] of this.players.entries()){
        const k=i?-1:1,pattern=this.phase?this.players[1-i].song:p.song;
        const full=this.phase===0?p.song.length===this.length:p.n===this.length;
        const title=full?'LOCKED IN!':swap?'MEMORIZE!':this.phase?'REPEAT!':'MAKE A TUNE';
        fieldPlayer(i,0,k*(landscape?97:90),()=>{
          box(0,0,landscape?125:231,86,17,INK,3.5);
          txt(title,0,-24,17,team[i],'Titan',landscape?118:191);
          for(let j=0;j<this.length;j++){
            const x=(j-(this.length-1)/2)*(landscape?29:52);
            const show=this.phase!==2||j<p.n||done;
            dot(x,12,landscape?12.7:22,'#53476d',2.5,MILK);
            if(show&&j<pattern.length)bandMate(x,12,landscape?.37:.657,-.03,t,pattern[j]);
            else if(!done)txt('?',x,12,18,MILK,'Titan')
          }
        });
        for(let j=0;j<3;j++)fieldPlayer(i,(j-1)*105,k*207,()=>{
          const hit=playTime-p.hit<.18&&j===p.j;
          dot(0,0,46,INK);dot(0,0,42,p.stun>playTime?'#fd7c74':hit?team[i]:MILK,2);
          bandMate(0,0,hit?.85:1.057,.07*sin(t*5+j),t,j,hit)
        })
      }
      tapeDeck(0,0,landscape?.519:.63,swap?ease(age*1.53)*TAU:.054*sin(t*5),t)
    }
  }
}

function pineappleFC(x,y,s,a,t,i,hit=false){
  place(x,y,s,a);
  for(let k=-1;k<=1;k++){
    place(k*7,-16,1,k*.55);
    path('M-7 4 Q-9 -15 1 -27 Q13 -13 5 5Z','#66ca55',3.3);pop()
  }
  for(let k of [-1,1]){
    line(k*12,16,k*16,31,7);
    sneaker(k*15,hit&&k>0?22:30,k,hit?-.73:0)
  }
  box(0,0,54,60,24,team[i],4);
  for(let k of [-1,1])for(let n=-1;n<=1;n++){
    const y=n*11;
    line(13*k,y-6,21*k,y+3,2.8,'#bd643c78')
  }
  face(0,1,.78,hit?'joy':'mad',t);
  box(0,-22,54,10,5,i?'#a867f8':RED,3);pop()
}
sportArt.foos=()=>{pineappleFC(-6,0,.69,-.23,0,0);pea(16,12,.642,.1,0,'shock')};
function foodBall(){
  const defs=[[-68,71],[68,71],[0,193]];
  const sign=nextServe;
  return {
    id:'foos',name:'Fruitball',shared:true,field:true,call:'SCORE!',
    hint:'Slide your team • Lift to boost',rule:'Move all three pineapples together',
    colors:['#6ac94e','#219765'],trim:'#416c47',resultY:129,
    food(x,y,s,a,t){pineappleFC(x,y,s*1.01,a,t,0,true);pea(x+32*s,y+12*s,s*.91,a,t,'shock')},
    sides:[],hits:0,goal:84,
    init(g){
      if(!g.i){
        nextServe=-sign;
        const a=.21+g.rand()*.26;
        this.ball={x:0,y:0,vx:242*sin(a)*(g.rand()>.5?1:-1),vy:sign*242*cos(a),a:0};
        this.serve=.72-.19*this.heat;this.sudden=7.7-2.18*this.heat
      }
      this.sides[g.i]={x:0,target:0,v:0,power:-1,feet:defs.map(([x,y])=>({x,y:g.i?-y:y,hit:-1}))}
    },
    input(g,e,x){
      const p=this.sides[g.i];
      if(e==='cancel')return;
      p.target=clamp(x,-130,130);
      if(e==='up'&&playTime-p.power>.53){p.power=playTime;band.sound('kickTap',g.i)}
    },
    step(dt){
      const b=this.ball,n=Math.ceil(dt*200),h=dt/n;
      const late=playTime>=this.sudden;
      if(late)this.goal=min(166,this.goal+dt*92);
      for(let j=0;j<n;j++){
        for(const sd of this.sides){
          const d=clamp(sd.target-sd.x,-h*935,h*935);
          sd.x+=d;sd.v=lerp(sd.v,h?d/h:0,1-Math.exp(-22*h));
          sd.feet.forEach((o,k)=>{o.x=defs[k][0]+sd.x*(k===2?1:.568)})
        }
        if(playTime<this.serve)continue;
        b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.vx*h*.019;
        if(abs(b.x)>155){b.x=Math.sign(b.x)*155;b.vx*=-1;band.sound('rail')}
        if(abs(b.y)>243){
          if(abs(b.x)<this.goal-7){
            if(abs(b.y)>258){finishTable(b.y>0?1:0);return}
          }else{b.y=Math.sign(b.y)*243;b.vy*=-1;band.sound('rail')}
        }
        for(const [i,p] of this.sides.entries()){
          const k=i?-1:1;
          if(b.vy*k<=0)continue;
          for(const o of p.feet){
            if(late&&abs(o.y)<100)continue;
            const offset=b.x-o.x;
            if((b.y-o.y)*k>4||hypot(offset,b.y-o.y)>31)continue;
            const boost=playTime-p.power<.245;
            const angle=clamp(offset*.038+p.v*.00085,-1.13,1.13);
            const speed=min(565,305+this.hits*24+this.heat*75+(boost?151:0));
            b.vx=sin(angle)*speed;b.vy=-k*cos(angle)*speed;o.hit=playTime;
            this.hits++;band.sound(boost?'kick':'flipper',this.hits);
            break
          }
        }
      }
      if(playTime>12.4)fieldDraw()
    },
    resultText(i){return roundWin===i?'SWEET GOAL!':'OUT TO LUNCH!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0),late=playTime>=this.sudden;
      rect(-170,-272,340,544,'#41b572');
      for(let j=-3;j<=3;j++)rect(-170,j*81-21,340,42,'#45c77c');
      line(-164,0,164,0,3,MILK);dot(0,0,45,null,3,MILK);
      box(0,0,328,500,10,null,3,MILK);
      for(const [i,p] of this.sides.entries()){
        const k=i?-1:1;
        box(0,k*264,this.goal*2,35,6,team[i],4);
        for(let j=-6;j<=6;j++)line(j*this.goal/7,252*k,j*this.goal/7,269*k,2,INK);
        box(0,219*k,213,57,4,null,3,MILK);
        for(let j=0;j<2;j++){
          if(!j&&late)continue;
          const y=(j?193:71)*k;
          line(-165,y,165,y,13);line(-165,y,165,y,7,'#aebbd3');line(-165,y-2,165,y-2,2,MILK)
        }
        for(const o of p.feet){
          if(abs(o.y)<100&&late)continue;
          const lit=at-p.power<.245||at-o.hit<.156;
          if(lit)star(o.x,o.y,32,GOLD,11,.81,2.4,INK,t*7);
          fieldPlayer(i,o.x,o.y,()=>pineappleFC(0,0,.66,lit?.17:-p.v*.00025,t,i,lit));
          if(at-o.hit<.41)fieldBurst(o.x,o.y,at-o.hit,team[i])
        }
        if(!done&&playTime<this.serve)fieldCue(i,133,'SLIDE!',team[i],16,94);
        if(!done&&late&&playTime-this.sudden<.69)fieldCue(i,85,'GOALIES!',team[i],16,104)
      }
      const b=this.ball;
      oval(b.x+1,b.y+5,15,11,'#103e4466');
      dot(b.x,b.y,16,MILK,2.6);pea(b.x,b.y,.66,b.a,t,'shock')
    }
  }
}

function dustBunny(x,y,s,a,t,panic){
  place(x,y,s,a);
  for(let k of [-1,1]){
    oval(k*12,-27,9,19,'#bab6c7',3.7,INK,k*.32);
    oval(k*12,-27,4,13,'#ff839d',0,INK,k*.32)
  }
  for(let j=0;j<11;j++)dot(20*sin(j*TAU/11),20*cos(j*TAU/11),10+j%3,'#b3aac6',3.6);
  dot(0,0,26,'#b3aac6');dot(1,-2,22,'#dbd6e1');
  face(0,1,.66,panic?'shock':'mad',t);
  if(!panic)box(-1,13,7,6,1,MILK,1.2);pop()
}
function windMachine(x,y,s,a,t,i,on){
  place(x,y,s,a);
  box(0,24,51,28,8,team[i],3.5);
  for(let k of [-1,1])dot(10*k,28,4,k<0?RED:MILK,1.8);
  dot(0,-6,35,team[i],4);dot(0,-6,29,'#53496f',3);
  for(let k=0;k<4;k++){
    place(0,-6,1,PI*.5*k+(on?23:2)*t);
    path('M-3 -4 Q-16 -22 0 -26 Q20 -28 4 -3Z',MILK,2);pop()
  }
  dot(0,-6,8,RED,2.4);pop()
}
sportArt.dust=()=>{dustBunny(-6,3,.68,-.18,0,true);windMachine(16,13,.43,.29,0,1,true)};
function dustStorm(){
  return {
    id:'dust',name:'Dust Up',field:true,shared:true,call:'BLOW THEM AWAY!',
    hint:'Drag your fan behind the bunnies',rule:'Fewest dust bunnies on your side wins',
    trim:'#935579',colors:['#eeac75','#ed7397'],resultY:122,
    food(x,y,s,a,t){dustBunny(x-9,y-5,s,a,t,true);windMachine(x+31,y+20,.61*s,-a,t,0,true)},
    fans:[],bunnies:[],limit:6.4,
    init(g){
      const k=g.i?-1:1;
      this.limit=6.4-1.57*this.heat;
      this.fans[g.i]={x:0,y:213*k,held:false};
      for(let j=0;j<4;j++)this.bunnies.push({x:(j%2?1:-1)*(46+g.rand()*61)*k,
        y:(j<2?39:128)*k,vx:k*(g.rand()-.5)*25,vy:0,a:0});
      if(!g.i)this.bunnies.push({x:0,y:0,vx:0,vy:0,a:0})
    },
    input(g,e,x,y){
      const p=this.fans[g.i],down=e==='down'||e==='move';
      if(down&&!p.held)band.sound('dryer');
      p.held=down;
      if(down){p.x=clamp(x,-142,142);p.y=(g.i?-1:1)*clamp((g.i?-y:y),21,242)}
    },
    count(i){return this.bunnies.filter(b=>i?b.y<-.5:b.y>.5).length},
    step(dt){
      const n=Math.ceil(dt*85),h=dt/n,damp=Math.exp(-2.31*h);
      for(let j=0;j<n;j++){
        for(const o of this.bunnies){
          for(const [i,p] of this.fans.entries()){
            if(!p.held)continue;
            const k=i?1:-1,dx=o.x-p.x,dy=(o.y-p.y)*k;
            if(dy < -34||dy>187)continue;
            const force=clamp(1-abs(dx)/(73+dy*.21))*clamp(1-max(0,dy)/187);
            o.vy+=k*h*2470*force;
            o.vx+=dx*h*force*13
          }
          o.vx*=damp;o.vy*=damp;o.x+=h*o.vx;o.y+=h*o.vy;
          if(abs(o.x)>147){o.x=147*Math.sign(o.x);o.vx*=-.83}
          if(abs(o.y)>220){o.y=220*Math.sign(o.y);o.vy*=-.46}
          o.a+=(o.vx+o.vy*.34)*h*.009
        }
        for(let j=0;j<this.bunnies.length;j++)for(let m=0;m<j;m++){
          const a=this.bunnies[j],b=this.bunnies[m],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.01;
          if(d>=38)continue;
          const delta=.51*(38-d),nx=dx/d,ny=dy/d;
          a.x-=nx*delta;a.y-=ny*delta;b.x+=nx*delta;b.y+=ny*delta;
          const impulse=max(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.75;
          a.vx-=nx*impulse;a.vy-=ny*impulse;b.vx+=nx*impulse;b.vy+=ny*impulse
        }
      }
      if(playTime>=this.limit){
        const diff=this.count(0)-this.count(1);
        if(!diff)fieldDraw();else finishTable(Number(diff>0))
      }
    },
    resultText(i){return roundWin===i?'SQUEAKY CLEAN!':'DUST BUSTED!'},
    drawField(done){
      const t=clock;
      for(let j=0;j<9;j++){
        const x=-170+j*38;
        rect(x,-272,38,544,j%2?'#dda57d':'#eeb988');
        line(x+1,-272,x+1,272,2,'#a27866');
        for(let n=0;n<4;n++)line(x,-350+n*190+(j%2)*110,x+38,-350+n*190+(j%2)*110,2,'#a27866');
        line(x+8,-272,x+8,272,2,'#fff3')
      }
      line(-170,0,170,0,7,INK);line(-170,0,170,0,3.5,MILK);
      for(const [i,p] of this.fans.entries()){
        const k=i?-1:1;
        if(p.held&&!done)for(let n=0;n<9;n++){
          const x=p.x+sin(n*76)*44,u=(2.4*t+n*.411)%1,y=p.y-k*(28+124*u);
          line(x,y,x,y-18*k,6,'#ffffff9b')
        }
        fieldPlayer(i,p.x,p.y,()=>windMachine(0,0,.83,.04*sin(t*5),t,i,p.held&&!done));
        fieldPlayer(i,0,250*k,()=>{
          if(landscape){dot(0,0,17,INK);txt(String(this.count(i)),0,0,22,team[i],'Titan')}
          else{duelClock(this.limit-playTime,this.limit);dot(88,0,16,INK);txt(String(this.count(i)),88,0,21,team[i],'Titan')}
        })
      }
      for(const o of this.bunnies){
        oval(o.x,o.y+14,21,9,'#733d4763');
        dustBunny(o.x,o.y,.63,o.a,t,abs(o.vy)>100)
      }
      if(landscape){place(0,0,.82,PI/2);duelClock(this.limit-playTime,this.limit);pop()}
    }
  }
}

function paperPal(x,y,s,a,t,mood){
  place(x,y,s,a);
  path('M-32 -39 H11 L32 -16 V39 H-32Z',MILK,4);
  path('M11 -39 V-16 H32Z','#91ceff',3.2);
  for(let j=-2;j<=2;j++)line(-25,11*j+6,24,11*j+6,2.4,'#94d5ff');
  line(-19,-33,-19,35,2.6,'#f98888');
  face(0,1,.842,mood,t);pop()
}
function lobsterChamp(x,y,s,a,t,mood){
  place(x,y,s,a);
  for(let j=0;j<3;j++)oval(0,29+j*7,13-j*2,7,RED,3);
  for(let k of [-1,1]){
    for(let j=0;j<3;j++)line(10*k,j*8,29*k,j*7+3,4);
    line(14*k,2,31*k,-17,10);line(14*k,2,31*k,-17,5,RED);
    pincer(37*k,-18,.61,k*.34,k,sin(t*11)>.6);
    line(5*k,-18,19*k,-46,3.2);dot(19*k,-46,4,GOLD,2)
  }
  oval(0,0,23,31,RED,4);face(0,-5,.63,mood,t);pop()
}
function contender(x,y,s,a,t,j,mood='grin'){
  if(j===0)novelty(1,x,y,s*.82,a,t,mood==='joy');
  if(j===1)paperPal(x,y,s,a,t,mood);
  if(j===2)lobsterChamp(x,y,s*.81,a,t,mood)
}
sportArt.lobster=()=>lobsterChamp(0,-1,.55,.21,0,'mad');
function lobsterLeague(){
  return {
    id:'lobster',name:'Rock Paper Lobster',field:true,shared:true,waitForGo:true,
    call:'PICK ONE!',hint:'Rock • Paper • Lobster snips!',rule:'Tap in secret. Last choice counts.',
    colors:['#f79961','#eb4766'],trim:'#803e65',resultY:169,
    food(x,y,s,a,t){lobsterChamp(x,y,s,a,t,'mad')},
    picks:[-1,-1],reveal:false,
    init(g){this.limit=2.82-this.heat*.73;this.bell=-1},
    input(g,e,x,y){
      if(this.reveal||e!=='down'||abs(y)<119)return;
      this.picks[g.i]=clamp(round(x/104)+1,0,2);band.sound('click')
    },
    step(){
      if(playTime<this.limit)return;
      if(!this.reveal){this.reveal=true;this.bell=playTime;band.sound('gong')}
      if(playTime-this.bell<.539)return;
      const [a,b]=this.picks;
      if(a===b)fieldDraw();
      else if(a<0||b<0)finishTable(a<0?1:0);
      else finishTable((a-b+3)%3===1?0:1)
    },
    resultText(i){return roundWin===i?['CRUSH!','WRAP!','SNIP!'][this.picks[i]]:'K.O.!'},
    drawField(done){
      const t=clock;
      rect(-170,-272,340,544,'#71336c');
      rays(0,0,344,26,t*.13,'#ff947481');
      for(let k of [-1,1])for(let j=0;j<3;j++)line(-167,(214+j*19)*k,167,(214+j*19)*k,7,MILK);
      for(let i=0;i<2;i++){
        const k=i?-1:1,j=this.picks[i];
        if(!this.reveal){
          for(let m=0;m<3;m++)fieldPlayer(i,(m-1)*104,k*187,()=>{
            box(0,4,95,94,18,INK);box(0,0,93,93,17,MILK,4);
            contender(0,0,.91,.07*sin(t*7+m),t,m)
          });
          fieldCue(i,landscape?80:95,j<0?'TAP ONE':'LOCKED IN',team[i],18,landscape?95:152)
        }else{
          const u=clamp((playTime-this.bell)*3.83);
          fieldPlayer(i,0,k*(83+101*(1-ease(u))),()=>{
            const won=done&&roundWin===i;
            star(0,0,77,team[i],13,.76,4,INK,t*.41);
            if(j>=0)contender(0,0,.91+backOut(u)*.39,.1*sin(t*9),t,j,won?'joy':'shock');
            else txt('?',0,0,62,INK,'Titan');
            if(won)crown(0,-66,.9,-.21)
          })
        }
      }
      if(!this.reveal){
        if(landscape){place(0,0,1,PI/2);duelClock(this.limit-playTime,this.limit);pop()}
        else{
          duelClock(this.limit-playTime,this.limit);
          for(let i=0;i<2;i++)fieldPlayer(i,0,i?-32:32,()=>txt('LOBSTER CUTS PAPER',0,0,15,MILK,'Titan',191,3))
        }
      }else{
        star(0,0,29,RED,10,.69,3);bolt(0,0,.81)
      }
    }
  }
}

function talkShow(x,y,s,a,t){
  place(x,y,s,a);
  line(7,9,39,41,20);line(7,9,39,41,12,RED);
  dot(-7,-6,35,SKY,4);dot(-7,-6,28,MILK,3);
  face(-8,-6,.75,'shock',t);
  spark(-26,-22,9,GOLD);pop()
}
sportArt.zoom=()=>talkShow(-2,-1,.681,.08,0);
function closeUp(){
  // The magnified image and all three answers use exactly the same sticker.
  const cast=['buy','rain','bleep','tune','ice','spot','flock','sofa','claw','car','mug','snap',
    'sock','foos','chicken','volley','tears','yoga','trash','lobster','juggle','mime','gran','mummy','nope','stilts','rails'];
  return {
    id:'zoom',name:'Extreme Close-Up',field:true,shared:true,waitForGo:true,
    call:'WHO IS IT?',hint:'Tap the matching picture first',rule:'One guess each. A wrong guess loses.',
    trim:'#244377',colors:['#915ce1','#422479'],resultY:110,
    food:talkShow,choices:[],picks:[null,null],first:Infinity,
    init(g){
      if(g.i)return;
      const pool=cast.slice();
      for(let j=0;j<3;j++)this.choices.push(pool.splice(floor(g.rand()*pool.length),1)[0]);
      this.correct=floor(g.rand()*3);this.shift=g.rand()*TAU;
      this.limit=4.3-.95*this.heat
    },
    input(g,e,x,y){
      if(!isDown(e)||abs(y)<131||this.picks[g.i])return;
      const j=clamp(round(x/105)+1,0,2),t=g.contactTime??playTime;
      this.picks[g.i]={j,t};this.first=min(this.first,t);band.sound('buzzer')
    },
    step(){
      if(playTime<min(this.first+.091,this.limit))return;
      const [a,b]=this.picks;
      if(!a&&!b){fieldDraw();return}
      if(a&&b&&abs(a.t-b.t)<.048){
        if((a.j===this.correct)===(b.j===this.correct))fieldDraw();
        else finishTable(a.j===this.correct?0:1);
        return
      }
      const i=!a||b&&b.t<a.t?1:0;
      finishTable(this.picks[i].j===this.correct?i:1-i)
    },
    resultText(i){return roundWin===i?'EAGLE EYES!':'REWIND!'},
    drawField(done){
      const t=clock,id=this.choices[this.correct];
      rect(-170,-272,340,544,shade(-272,272,'#473483','#8d3891'));
      for(let j=-4;j<=4;j++)line(j*41,-272,j*41,272,13,'#b397f240');
      const p=done?1:clamp(playTime/(this.limit*.79)),zoom=1.43+16*(1-p)**3;
      for(const [i,pick] of this.picks.entries()){
        const k=i?-1:1;
        fieldPlayer(i,0,k*68,()=>{
          box(0,0,landscape?124:210,118,21,team[i],4);
          box(0,0,landscape?111:193,103,16,INK,3.3);
          place(0,0);clipBox(0,0,landscape?103:185,95,12);
          rect(-96,-50,192,102,MILK);
          place(0,0,zoom);
          c.translate(-10*cos(this.shift)*(1-p),-10*sin(this.shift)*(1-p));
          printArt(id,72,72,stickerArt[id]);pop();
          for(let n=-9;n<=9;n++)line(-96,n*5,96,n*5,1,'#43317b34');
          pop()
        });
        for(let j=0;j<3;j++){
          const correct=done&&j===this.correct,wrong=done&&pick?.j===j&&!correct;
          fieldPlayer(i,(j-1)*105,204*k,()=>{
            box(0,5,97,96,20,INK);box(0,0,94,93,20,correct?MINT:wrong?RED:MILK,4);
            place(0,0,1.21);printArt(this.choices[j],72,72,stickerArt[this.choices[j]]);pop()
          })
        }
      }
      if(!landscape){place(0,0,.9);duelClock(this.limit-playTime,this.limit);pop()}
    }
  }
}
