'use strict';
// More games for the midway. Every player owns one pointer on their end of
// the table. Both ends read the same world and the same clock.
const midwayArt={};
function painter(x,y,s,a,t,i,held){
  place(x,y,s,a);
  const col=team[i];
  box(0,-32,27,17,4,MILK,3.5);
  dot(0,-32,5,INK);dot(1,-33,2.2,col);
  box(0,2,48,61,10,col,4);
  rect(-16,-22,7,45,'#ffffff77');
  for(let k of [-1,1])box(0,k*27,51,8,4,MILK,3.2);
  face(0,-1,.56,held?'mad':'grin',t);
  if(held)for(let n=-1;n<=1;n++){
    const u=(t*3.8+n*.32+1)%1;
    dot(n*(2+u*12),-33-u*21,4-u,col,2)
  }
  pop()
}
midwayArt.paint=()=>painter(0,5,.74,.23,0,1,true);
function paintDuel(){
  const rail=j=>(j-2)*64;
  const leader=p=>abs(p)<.06?-1:p>0?0:1;
  return {
    id:'paint',name:'Spray Day',field:true,shared:true,call:'PAINT MORE!',
    rule:'Hold the most stars at the bell',hint:'Drag to claim the most stars',
    trim:'#733b99',colors:['#fe9852','#d23886'],resultY:86,
    food(x,y,s,a,t){painter(x,y,s,a,t,0,true)},
    players:[],lanes:[0,0,0,0,0],flip:[-1,-1,-1,-1,-1],limit:6.3,
    tune(k){this.limit=6.3-k*1.68},
    init(g){this.players[g.i]={j:2,held:false,changed:-1}},
    input(g,e,x){
      const p=this.players[g.i];
      if(e==='up'||e==='cancel'){p.held=false;return}
      const j=clamp(round(x/64)+2,0,4);
      if(!p.held||p.j!==j){
        p.changed=playTime;band.sound('spray',j)
      }
      p.j=j;p.held=true
    },
    step(dt){
      const [a,b]=this.players;
      for(let j=0;j<5;j++){
        const power=Number(a.held&&a.j===j)-Number(b.held&&b.j===j);
        const old=this.lanes[j],next=clamp(old+power*dt*1.24,-1,1);
        this.lanes[j]=next;
        if(leader(old)!==leader(next)&&leader(next)>=0){this.flip[j]=playTime;band.sound('lights',j)}
      }
      if(playTime>=this.limit){
        const count=this.lanes.reduce((n,p)=>n+(leader(p)<0?0:Math.sign(p)),0);
        if(!count)fieldDraw();else finishTable(count>0?0:1)
      }
    },
    resultText(i){return i===roundWin?'FRESH COAT!':'PAINTED!'},
    drawField(done){
      const t=clock;
      rect(-170,-272,340,544,shade(-272,272,'#3d4058','#513862'));
      for(let j=0;j<5;j++){
        const x=rail(j),p=this.lanes[j],cy=-p*144,own=leader(p);
        box(x,0,61,362,16,MILK,3);
        place(x,0);clipBox(0,0,57,358,13);
        for(let i=0;i<2;i++){
          const k=i?-1:1;
          rect(-29,min(k*180,cy),58,abs(k*180-cy),team[i]);
          for(let m=0;m<4;m++){
            const u=.4+wave(t+m*3+j*.71+i*2,.44)*.6;
            box(-22+m*15,cy,14,u*36,7,team[i])
          }
          for(let n=0;n<7;n++)dot(sin(n*32+j)*24,cy+(k*180-cy)*(n+.5)/7,1+n%4,'#ffffff96')
        }
        rect(-22,-186,6,372,'#ffffff6a');pop();
        for(const [i,o] of this.players.entries())if(!done&&o.held&&o.j===j){
          const k=i?-1:1;
          line(x,k*178,x,cy,9,'#fff8');
          for(let n=0;n<17;n++){
            const u=(n/17+t*2.55)%1;
            dot(x+sin(n*56+t*13)*(2+u*21),lerp(k*178,cy,u),3+u*3,team[i],1.4,'#41285586')
          }
        }
        const z=1-clamp((playTime-this.flip[j])/.35);
        place(x,0,1+z*.18,sin(z*PI)*.29);
        dot(0,0,25,INK,2.8,MILK);
        star(0,0,23,own<0?'#a79db9':team[own],5,.58,1,INK,own===1?PI:0);
        for(let k of [-1,1])oval(k*4,0,1.75,3.8,INK);pop()
      }
      for(const [i,o] of this.players.entries()){
        const k=i?-1:1;
        for(let j=0;j<5;j++)if(o.j!==j)oval(rail(j),k*205,13,6,'#ffffff43');
        fieldPlayer(i,rail(o.j),k*207,()=>painter(0,0,.77,sin(t*17)*(o.held?.08:.04),t,i,o.held&&!done));
        place(0,k*253);duelClock(this.limit-playTime,this.limit);pop();
        if(playTime<1.32&&!o.held)fieldCue(i,94,'DRAG TO PAINT',team[i],17,landscape?137:170)
      }
    }
  }
}

function henBalloon(x,y,s,a,t,panic){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*43,4,k,.2*sin(t*15)*k,1);
    path('M-5 24 Q-17 -23 19 -25 Q32 -26 25 -14 Q38 -13 30 -3 Q34 7 24 12 Q7 22 -5 24Z',MILK,4);pop()
  }
  oval(0,2,51,49,'#ffaf77',4);
  oval(-2,-1,48,44,panic?'#ff8967':MILK);
  path('M-19 -40 Q-33 -72 -9 -58 C-6 -81 19 -73 13 -54 Q38 -58 22 -39Z',RED,4);
  for(let k of [-1,1]){
    dot(k*17,-7,15,'#fff',3.4);
    oval(k*13+sin(t*4)*2,-7,panic?3:5,panic?4:7,INK);
    dot(k*32,11,6,'#fc9f85');
    if(panic){
      line(k*7,-28,k*28,-21,4.4);oval(k*39,-26+sin(t*6)*5,4,7,SKY,2,INK,k*.3)
    }
  }
  oval(2,23,8,14,RED,3);
  path('M-17 10 L0 4 L17 10 L0 24Z','#ff9c1b',3.5);
  path('M-17 10 L0 1 L17 10 L0 14Z',GOLD,2.5);
  oval(-30,-29,8,4,'#fff',0,INK,-.56);pop()
}
midwayArt.chicken=()=>henBalloon(0,5,.452,-.2,0,true);
function playChicken(){
  return {
    id:'chicken',name:'Chicken Out',shared:true,field:true,waitForGo:true,
    call:'DON’T POP!',hint:'Tap last before it pops!',rule:'Latest tap before POP wins',
    trim:'#4c97cd',colors:['#42dddb','#5279e7'],resultY:162,
    food(x,y,s,a,t){henBalloon(x,y,s*.73,a,t,true)},
    locked:[null,null],tick:-1,burst:false,
    init(g){
      if(g.i)return;
      this.red=2.76+g.rand()*.78-this.heat*.64;
      this.end=this.red+.24+g.rand()*(1.27-this.heat*.34)
    },
    score(t){return round(81*clamp(t/this.red,0,1.7))},
    input(g,e){
      if(e!=='down'||this.locked[g.i]!==null)return;
      const t=g.contactTime??playTime;
      if(t>=this.end)return;
      this.locked[g.i]=this.score(t);band.sound('clack')
    },
    step(){
      this.burst=playTime>=this.end;
      const tick=floor((playTime/this.red)**1.7*13);
      if(!this.burst&&tick!==this.tick){this.tick=tick;band.sound('rubber',tick)}
      const [a,b]=this.locked;
      if(this.burst||a!==null&&b!==null){
        band.sound(this.burst?'henPop':'tweet');
        if(a===b)fieldDraw();else finishTable((a??-1)>(b??-1)?0:1)
      }
    },
    resultText(i){return this.locked[i]===null?'POPPED!':roundWin===i?'CLUCK YEAH!':'TOO SOON!'},
    drawField(done){
      const t=clock,p=clamp(playTime/this.red,0,1.56),panic=p>=1;
      rect(-170,-272,340,544,shade(-272,272,'#5990ed','#6a77d2'));
      rays(0,0,394,15,t*.19,panic?'#ff7380a0':'#ffffff22');
      for(let j=0;j<8;j++)cloud((t*25+114*j)%470-235,sin(j*7)*187,.31+j%3*.14,'#fff7');
      const size=.53+p*1.04;
      if(this.burst){
        star(0,0,154,GOLD,15,.68,5,INK,.22);star(0,0,130,RED,14,.69,5);
        for(let k=-1;k<=1;k+=2)for(let j=0;j<8;j++){
          const r=101+min(.56,elapsed)*(46+j*13),a=j*25+k*2;
          oval(sin(a)*r,cos(a)*r,7,19,MILK,2.6,INK,elapsed*10+a)
        }
        for(let i=0;i<2;i++)fieldPlayer(i,0,i?-41:41,()=>shout('POP!',0,0,36,MILK,114,-.12))
      }else{
        for(let k of [-1,1]){
          line(k*21,-k*size*34,k*70,k*201,3);
          line(k*21,-k*size*34,k*70,k*201,1.4,MILK)
        }
        henBalloon(sin(t*(panic?55:4))*(panic?6:3),0,size*(1+.02*sin(t*17)),.065*sin(t*(panic?23:4)),t,panic)
      }
      for(let i=0;i<2;i++){
        const k=i?-1:1,locked=this.locked[i],value=locked??(done?0:this.score(playTime));
        place(0,k*224,1,i?PI:0);
        box(0,4,314,77,24,INK,4);box(0,0,314,77,24,team[i],4);
        box(-32,0,210,29,13,INK);
        box(36,0,62,19,8,RED);
        const w=clamp(value/116)*196;
        if(w>1)box(-130+w/2,0,w,14,7,locked===null?MILK:'#3eb875');
        for(let j=0;j<4;j++)line(-94+34*j,-9,-94+34*j,9,2.5,INK);
        place(109,0,1,landscape?(i?1:-1)*PI/2:0);txt(String(value),0,0,32,INK,'Titan',53);pop();pop();
        if(!done)fieldCue(i,landscape?137:158,locked!==null?'BANKED!':panic?'TAP NOW!':'TAP BEFORE POP',locked===null&&panic?RED:team[i],17,landscape?94:178)
      }
    }
  }
}

function puffFish(x,y,s,a,t,mood='o'){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*35,0,k,k*sin(t*20)*.42,1);
    path('M-4 -2 Q22 -33 19 -5 Q24 22 0 15Z','#ff9b51',4);
    line(5,1,12,-5,3.4);pop()
  }
  star(0,0,48,'#ff9645',13,.67,3.2);
  dot(0,0,35,GOLD,3.1);oval(0,10,30,22,MILK);
  for(let k of [-1,1]){dot(k*21,-17,4,'#f9842b');dot(k*13,-23,3,'#f9842b')}
  face(0,-1,.84,mood,t);
  if(mood==='o'){oval(0,11,10,9,'#ff7742',3);oval(0,11,4,5,INK)}
  pop()
}
function beachSeal(x,y,s,a,t,i,mood){
  place(x,y,s,a);
  oval(0,22,26,23,team[i],4);
  for(let k of [-1,1]){
    oval(k*33,20,11,22,'#76a9d4',4,INK,k*(-1.1+.25*sin(t*7)));
    oval(k*9,42,8,17,'#76a9d4',4,INK,k*-.75)
  }
  oval(0,-6,36,31,'#89bdf6',4);
  oval(0,-1,31,24,'#e5ffff');
  face(0,-5,.77,mood,t);
  for(let k of [-1,1]){
    oval(k*7,-1,9,6,MILK,2.5);
    for(let j=0;j<2;j++)line(k*17,-1+j*4,k*36,-7+j*11,2.2)
  }
  oval(0,-6,7,5,INK);
  box(0,-31,53,11,5,team[i],3.2);
  path('M-17 -36 Q-16 -53 8 -49 Q18 -46 19 -36Z',team[i],3);
  pop()
}
midwayArt.volley=()=>puffFish(0,0,.586,-.08,0);
function puffVolley(){
  const baseline=153;
  return {
    id:'volley',name:'Puffball',shared:true,field:true,call:'BOUNCE IT!',
    hint:'Slide your seal under the ring',rule:'Catch the fish • Angle it back',
    trim:'#326ec1',colors:['#65b1f9','#3bcbd4'],resultY:91,
    food(x,y,s,a,t){puffFish(x,y,s*.8,a,t)},
    players:[],hits:0,splash:-1,
    init(g){
      this.players[g.i]={x:0,goal:0,v:0,held:false,boop:-1};
      if(g.i)return;
      this.serve=g.rand()<.5?1:-1;
      this.ball={x:0,y:0,z:0,from:0,start:0,target:this.serve*(79+g.rand()*32),
        receiver:g.rand()<.5?0:1,time:1.32-this.heat*.24,age:0}
    },
    input(g,e,x){
      const a=this.players[g.i];a.held=e!=='cancel'&&e!=='up';
      if(e!=='cancel')a.goal=clamp(x,-131,131)
    },
    step(dt){
      const b=this.ball;
      for(const p of this.players){
        const d=clamp(p.goal-p.x,-dt*800,dt*800);
        p.x+=d;p.v=lerp(p.v,dt>0?d/dt:0,1-Math.exp(-16*dt))
      }
      b.age+=dt;
      const u=clamp(b.age/b.time),k=b.receiver?-1:1;
      b.x=lerp(b.from,b.target,u);b.y=lerp(b.start,k*baseline,u);
      b.z=4*u*(1-u);
      if(u<1)return;
      const p=this.players[b.receiver],offset=b.x-p.x;
      if(abs(offset)>max(40,60-1.5*this.hits-this.heat*5)){
        this.splash=playTime;band.sound('bellyFlop');finishTable(1-b.receiver);return
      }
      p.boop=playTime;this.hits++;
      band.sound('flipper',this.hits);
      // Catch on either cheek to steer. A swat carries more sideways speed.
      const aim=.49*b.x+offset*2.85+p.v*.156+this.serve*52;
      this.serve=-this.serve;
      b.from=b.x;b.start=b.y;b.target=clamp(aim,-129,129);
      b.receiver=1-b.receiver;b.age=0;
      b.time=max(.39,1.04-.046*this.hits-.17*this.heat)
    },
    resultText(i){return i===roundWin?'SEAL OF APPROVAL!':'FISH FOOD!'},
    drawField(done){
      const t=clock,b=this.ball,at=playTime+(done?elapsed:0);
      rect(-170,-272,340,544,shade(-272,272,'#29b6c9','#6defe4'));
      for(let j=0;j<88;j++){
        const x=sin(j*42.48)*170,y=sin(15.11*j)*274+sin(t*4+j*7)*5;
        line(x-5,y,x+5,y,3,'#ffffff65')
      }
      for(let k of [-1,1]){
        rect(-170,k>0?215:-272,340,57,'#ffce82');
        for(let j=-5;j<6;j++){
          dot(j*35,k*(214+sin(t*4+j)*7),27,'#ffecb1',7,'#fff9')
        }
        line(-165,k*11,165,k*11,5,MILK)
      }
      for(let j=-16;j<=15;j++)line(j*10,-11,j*10+8,11,2.3,'#fff9');
      for(let k of [-1,1])dot(k*157,0,11,RED,3);
      if(!done){
        const u=1-clamp(b.age/b.time);
        for(const r of [33,36+33*u])dot(b.target,b.receiver?-baseline:baseline,r,null,4,INK);
        dot(b.target,b.receiver?-baseline:baseline,33,'#ff4a7673',4,MILK)
      }
      for(const [i,p] of this.players.entries()){
        const k=i?-1:1,j=clamp((at-p.boop)*4),bounce=sin(j*PI);
        oval(p.x,k*211,35,10,'#d17c614e');
        fieldPlayer(i,p.x,k*(193-bounce*19),()=>{
          beachSeal(0,0,.89,-p.v*.00031+.05*sin(t*4),t,i,done?roundWin===i?'joy':'shock':j<1?'squint':'grin')
        });
        if(!done&&this.hits===0&&b.receiver===i)fieldCue(i,landscape?76:246,'CATCH!',team[i],17,97);
        fieldBurst(p.x,k*baseline,at-p.boop,team[i])
      }
      oval(b.x,b.y,19+9*b.z,10+6*b.z,'#18326975');
      if(!done){
        puffFish(b.x,b.y-b.z*27,.48+.35*b.z,b.x*.006+t*3,t);
        if(this.hits>1)fieldPlayer(b.receiver,130,0,()=>{dot(0,0,14,INK);txt(String(this.hits),0,0,19,MILK)})
      }else{
        for(let j=0;j<13;j++){
          const a=j*TAU/13,d=ease(elapsed*2.7)*(46+j%3*16);
          dot(b.x+d*sin(a),b.y+d*cos(a),12*(1-clamp(elapsed*1.6)),MILK)
        }
        puffFish(b.x*(1-clamp(elapsed*2)),b.y*(1-clamp(elapsed*2)),.6+ease(elapsed*3)*.45,elapsed*TAU,t,'joy')
      }
    }
  }
}

function rune(x,y,s,j){
  place(x,y,s);
  if(j===0)star(0,0,26,GOLD,5,.55,3.4);
  if(j===1){
    path('M-2 -25 C-31 -24 -30 19 -5 23 Q13 28 24 9 Q-10 17 -2 -25Z',SKY,3.6);
    spark(12,-9,9,INK)
  }
  if(j===2)heart(0,1,47,RED);
  pop()
}
function witchToad(x,y,s,a,t,i){
  place(x,y,s,a);
  frog(0,4,.9,.04*sin(t*7),t,team[i]);
  place(1,-29,.89,.126);
  path('M-27 1 Q-18 -62 26 -52 Q5 -45 26 2Z','#8649ce',4.6);
  star(2,-24,8,GOLD);
  box(0,-8,49,11,5,team[i],3);
  oval(0,0,44,8,'#6433ae',4);pop();pop()
}
midwayArt.hex=()=>witchToad(0,6,.49,-.18,0,1);
function toadCode(){
  const limit=7.5;
  return {
    id:'hex',name:'Toad Code',shared:true,field:true,call:'CAST FIRST!',
    hint:'Tap the matching symbols',rule:'Turn the other wizard into a toad',
    trim:'#573b9f',colors:['#9f68f4','#6445a4'],resultY:143,
    waitForGo:true,players:[],code:[],first:Infinity,
    food(x,y,s,a,t){witchToad(x,y,s*.82,a,t,1)},
    init(g){
      this.players[g.i]={n:0,stun:0,when:Infinity,hit:-1,button:null};
      if(g.i)return;
      for(let j=0;j<4+round(2*this.heat);j++){
        const last=this.code.at(-1);
        let next=floor(g.rand()*3);
        if(next===last&&g.rand()<.65)next=(next+1)%3;
        this.code.push(next)
      }
    },
    input(g,e,x,y){
      const p=this.players[g.i];
      if(e!=='down'||p.stun>playTime||p.n>=this.code.length||abs(y)<139)return;
      const j=clamp(round(x/105)+1,0,2);
      p.button=j;p.hit=playTime;
      if(j!==this.code[p.n]){p.stun=playTime+.42;band.sound('oops');return}
      band.sound('spell',p.n++);
      if(p.n===this.code.length){
        p.when=g.contactTime??playTime;
        this.first=min(p.when,this.first)
      }
    },
    step(){
      if(playTime<min(limit,this.first+.065))return;
      const [a,b]=this.players;
      if(a.n===b.n&&(a.when===b.when||abs(a.when-b.when)<.048))fieldDraw();
      else{
        band.sound('hex');finishTable(a.n===b.n?Number(a.when>b.when):Number(a.n<b.n))
      }
    },
    resultText(i){return i===roundWin?'ABRACADABRA!':'RIBBIT!'},
    drawField(done){
      const t=clock;
      rect(-170,-272,340,544,shade(-272,272,'#7330a5','#392366'));
      for(let j=0;j<53;j++)spark(160*sin(17*j),cos(7*j)*266,2+wave(t+j)*4,'#fff9',j);
      const [a,b]=this.players,center=35*(b.n-a.n)/this.code.length;
      for(const [i,p] of this.players.entries()){
        const k=i?-1:1,stunned=p.stun>playTime,lose=done&&roundWin===1-i;
        const cx=k*103,cy=k*87;
        line(cx,cy,-center,center,14,INK);
        line(cx,cy,-center,center,8,team[i]);
        for(let j=0;j<6;j++){
          const u=(j/6+t*1.58)%1;
          spark(lerp(cx,-center,u),lerp(cy,center,u),6, MILK,t*4)
        }
        fieldPlayer(i,cx,cy,()=>{
          if(lose)witchToad(0,0,.75,.09*sin(t*16),t,i);
          else wizard(0,-6+sin(t*4)*3,.36,stunned?sin(t*32)*.14:0,t,stunned?'dead':'grin');
          if(lose)fieldBurst(0,0,elapsed,team[i])
        });
        fieldPlayer(i,0,k*95,()=>{
          box(0,0,83,82,21,team[i],4);box(0,0,70,69,17,MILK,3);
          if(stunned)shout('X',0,0,38,RED,55);
          else if(p.n<this.code.length)rune(0,0,1.27+.07*sin(t*5),this.code[p.n]);
          else star(0,0,26,GOLD,10,.69,3);
        });
        for(let j=0;j<this.code.length;j++){
          const y=k*(48+j*15);
          dot(-cx,y,6,j<p.n?team[i]:'#635085',2.4)
        }
        for(let j=0;j<3;j++)fieldPlayer(i,(j-1)*105,k*207,()=>{
          const hit=p.button===j&&playTime-p.hit<.16;
          dot(0,0,46,INK,4);
          dot(0,0,43,stunned?'#d392b5':hit?team[i]:MILK,2);
          dot(0,0,35,null,3,'#712b5726');
          rune(0,0,hit?1.03:1.29,j)
        })
      }
      star(-center,center,23+sin(t*19)*4,MILK,8,.71,3,INK,t*2);
      dot(-center,center,12,RED,2)
    }
  }
}

function mustacheDrum(x,y,s,a,t,i,hit){
  place(x,y,s,a);
  box(0,8,84,57,15,team[i],4);
  for(let j=-1;j<=1;j++)pathLoop(j*22);
  function pathLoop(x){line(x-11,-6,x,30,3);line(x,30,x+11,-6,3)}
  oval(0,31,42,14,RED,4);
  oval(0,-7,47,35,RED,4);oval(0,-13,47,34,MILK,4);
  face(0,-16,.9,hit?'joy':'grin',t);
  for(let k of [-1,1]){
    place(0,-9,k,0,1);
    path('M-1 0 Q13 -7 19 3 Q26 12 31 2 Q35 25 1 12Z',INK,2);pop();
    place(k*34,-36,k,(hit?-.89:-.22+sin(t*9)*.13)*k,1);
    line(0,0,20,-22,8);line(0,0,20,-22,3,GOLD);dot(20,-22,8,RED,3);pop()
  }
  pop()
}
midwayArt.bongo=()=>mustacheDrum(0,4,.478,-.13,0,0,false);
function drumBattle(){
  const total=8;
  return {
    id:'bongo',name:'Bongo Bros',shared:true,field:true,call:'ON THE BEAT!',
    hint:'Tap when the rings meet',rule:'Best timing wins after eight beats',
    trim:'#90215d',colors:['#f75267','#8e408e'],resultY:109,waitForGo:true,
    food(x,y,s,a,t){mustacheDrum(x,y,s*.85,a,t,0,false)},
    players:[],played:-1,
    init(g){
      this.players[g.i]={score:0,hit:-1,last:-1,bonus:0};
      if(g.i===0){
        this.beat=.604-this.heat*.144;
        this.first=this.beat*2;
        this.last=this.first+this.beat*(total-1)
      }
    },
    input(g,e){
      if(e!=='down')return;
      const p=this.players[g.i],t=g.contactTime??playTime,u=(t-this.first)/this.beat,n=round(u);
      if(n<0||n>=total||p.last===n||t-p.hit<.2)return;
      // Only the first tap on each beat counts. Keep the full resolution
      // of the pointer timestamp so both players can score on one frame.
      p.hit=t;p.last=n;
      p.bonus=round(100*clamp(1-abs(u-n)*2.63));
      p.score+=p.bonus;
      band.sound(p.bonus<20?'bounce':'tom',g.i)
    },
    step(){
      const n=floor(playTime/this.beat);
      if(n!==this.played&&n<total+2){this.played=n;band.sound('bongoBeat',n)}
      if(playTime>this.last+.35){
        const [a,b]=this.players;
        if(a.score===b.score)fieldDraw();else finishTable(Number(a.score<b.score))
      }
    },
    resultText(i){return roundWin===i?'GROOVY!':'OFF BEAT!'},
    drawField(done){
      const t=clock,beat=this.beat,u=playTime/beat;
      rect(-170,-272,340,544,shade(-272,272,'#ae3599','#562987'));
      rays(0,0,379,17,t*.2,'#ffac601f');
      dots(-170,-272,340,544,2.1,17,'#fff2');
      for(let j=-5;j<=5;j++){
        const h=19+21*(1-(u%1))+16*sin(12*j+t*16);
        box(j*29,0,18,2*h,8,j%2?'#ff94d2':'#a986ec',2.6)
      }
      for(const [i,p] of this.players.entries()){
        const k=i?-1:1,hit=playTime-p.hit<.17,r=62;
        fieldPlayer(i,0,k*130,()=>{
          dot(0,0,79,INK);dot(0,0,73,'#63305d');
          dot(0,0,r,hit&&p.bonus?'#d475ff':'#372456',6,MILK);
          if(!done)for(let j=0;j<total;j++){
            const a=2+j-u;
            if(a<-.2||a>1.29)continue;
            place(0,0);alpha(clamp((1.29-a)*3)*clamp((a+.2)*6));
            dot(0,0,r+a*66,null,12,INK);dot(0,0,r+a*66,null,7,team[i]);pop()
          }
          const dt=playTime-p.hit;
          mustacheDrum(0,4,.74+(hit?.13:0),.085*sin(PI*u),t,i,hit);
          if(!done&&dt<.37){
            place(0,-11-36*clamp(dt/.37));alpha(clamp((.37-dt)*12));
            shout(p.bonus?'+'+p.bonus:'MISS',0,0,27,p.bonus?team[i]:RED,93,-.09);pop()
          }
        });
        fieldPlayer(i,landscape?119:0,k*(landscape?186:239),()=>{
          box(0,0,98,38,18,INK);txt(p.score+'',0,0,25,team[i],'Titan')
        });
        if(!done&&u<1.3)fieldCue(i,landscape?216:40,landscape?'READY':'GET READY',team[i],16,landscape?91:125)
      }
    }
  }
}

function paperDonkey(x,y,s,a,t){
  place(x,y,s,a);
  for(let j=0;j<4;j++)line(-23,4,-43-sin(12*t+j)*4,-12+j*7,4,[MINT,GOLD,RED,SKY][j]);
  for(let k of [-1,1]){
    box(k*17,22,14,25,4,MINT,3.4);
    box(k*17,33,14,10,3,'#a86bf9',3)
  }
  box(0,4,56,32,8,GOLD,3.8);
  for(let j=0;j<3;j++){
    place(0,j*8-6);path('M-26 0 H26 V10 L19 6 L13 10 L6 6 L0 10 L-6 6 L-13 10 L-19 6 L-26 10Z',[RED,'#b663fb',SKY][j],1.5);pop()
  }
  place(19,-12,1,-.18+.11*sin(t*6));
  for(let k of [-1,1])oval(k*9,-20,6,15,k===1?RED:GOLD,3,INK,k*.26);
  box(3,-1,37,32,10,MINT,3.7);oval(15,3,15,11,'#ffe482',3);
  dot(20,2,2.8,INK);oval(-2,-6,6,8,'white',2);dot(-1,-5,3.6,INK);pop();pop()
}
midwayArt.pinata=()=>paperDonkey(0,3,.66,.16,0);
function sugarSpin(){
  return {
    id:'pinata',name:'Piñata Pop',field:true,shared:true,waitForGo:true,
    call:'HIT THREE!',hint:'Tap when a piñata lines up',rule:'Miss a swing and you sit one out',
    trim:'#a33957',colors:['#f3924a','#e54469'],resultY:92,
    food(x,y,s,a,t){paperDonkey(x,y,s*.92,a,t)},
    players:[],hits:[],start:0,first:Infinity,
    init(g){
      this.players[g.i]={n:0,fire:-1,ready:0,hit:false,scoreAt:Infinity};
      if(!g.i){
        this.turn=g.rand()<.5?-1:1;
        this.start=g.rand()*PI*.5;
        this.rpm=1.72+this.heat*.69
      }
    },
    angle(t){return this.start+this.turn*(this.rpm*t+.034*t*t)},
    input(g,e){
      const p=this.players[g.i],t=g.contactTime??playTime;
      if(e!=='down'||t<p.ready||p.n===3)return;
      const a=this.angle(t),k=g.i?-1:1;
      p.fire=t;
      p.hit=false;
      for(let j=0;j<4;j++){
        const theta=a+PI*.5*j;
        if(cos(theta)*k<0||abs(sin(theta))>.306)continue;
        p.hit=true;p.n++;
        this.hits.push({t,j,i:g.i,x:sin(theta)*108,y:cos(theta)*108});
        band.sound('candy',p.n);
        if(p.n===3){p.scoreAt=t;this.first=min(t,this.first)}
        break
      }
      if(!p.hit)band.sound('whoosh');
      p.ready=t+(p.hit?.39:1.07-this.heat*.18)
    },
    step(){
      if(playTime<min(8.5,this.first+.09))return;
      const [a,b]=this.players;
      if(a.n===b.n&&(a.n<3||abs(a.scoreAt-b.scoreAt)<.048))fieldDraw();
      else finishTable(a.n===b.n?Number(a.scoreAt>b.scoreAt):Number(a.n<b.n))
    },
    resultText(i){return i===roundWin?'SUGAR RUSH!':'CRUMBS!'},
    drawField(done){
      const t=clock,at=playTime+(done?elapsed:0),a=this.angle(playTime);
      rect(-170,-272,340,544,'#ef565c');
      rays(0,0,367,26,-.11*t,'#fcbe4a70');
      dot(0,0,155,'#de2182',5);dot(0,0,147,'#8e4ebb',4);
      for(let j=0;j<32;j++)dot(sin(j*PI/16)*151,cos(j*PI/16)*151,4.8,j%2===floor(t*4)%2?GOLD:MILK,1.6);
      for(let j=0;j<4;j++){
        const theta=a+PI*.5*j;
        line(0,0,sin(theta)*106,cos(theta)*106,14,INK);
        line(0,0,sin(theta)*106,cos(theta)*106,8,GOLD)
      }
      for(const [i,p] of this.players.entries()){
        const k=i?-1:1,dt=at-p.fire,u=clamp(dt/.34);
        const ready=at>=p.ready,win=p.n===3;
        box(0,108*k,72,88,19,ready?'#fff8':'#2816355c',4,ready?MILK:INK);
        place(0,216*k,1,i?PI:0);
        for(let j=0;j<3;j++)star(82+24*j,1,12,p.n>j?team[i]:'#823654',5,.54,2);
        place(-100,0,1,landscape?(i?1:-1)*PI/2:0);
        if(!ready&&!p.hit)shout('MISS',0,0,18,MILK,79);
        else txt(p.n+' / 3',0,0,23,MILK,'Titan',72,4);
        pop();
        place(0,0,1,sin(u*PI)*.12);
        const h=(1-u*u)*69;
        line(0,20,0,-26-h,20);line(0,20,0,-26-h,12,team[i]);
        box(0,-20-h,65,42,8,ready||p.hit?team[i]:'#a66a88',4);
        line(-19,-36-h,-19,-4-h,7,MILK);
        star(4,-20-h,13,RED,5,.5,2);
        glove(-4,13,1,.62);pop();
        if(ready&&!win)arrow(0,-60,.86,-PI/2,team[i]);
        pop()
      }
      for(let j=0;j<4;j++){
        const theta=a+PI*.5*j,x=sin(theta)*108,y=cos(theta)*108;
        const hit=this.hits.some(h=>h.j===j&&at-h.t<.31);
        if(!hit){
          dot(x,y,36,abs(x)<33?GOLD:MILK,3.1);
          paperDonkey(x-1,y+2,.66,-theta,t)
        }
      }
      dot(0,0,34,RED,3.8);
      star(0,0,29,GOLD,7,.68,3.2,INK,-a);face(0,0,.53,'joy',t);
      for(const h of this.hits)fieldBurst(h.x,h.y,at-h.t,team[h.i])
    }
  }
}
