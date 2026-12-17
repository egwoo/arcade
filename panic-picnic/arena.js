'use strict';
// One surface, two opponents. These games share the table coordinates,
// but the players' fingers are still captured independently by picnic.js.
function cowboyHat(x,y,s,a){
  place(x,y,s,a);
  path('M-44 6 Q-35 -42 -19 -41 Q2 -33 19 -43 Q35 -47 41 8Z','#e18a39',4.4);
  path('M-27 -9 Q-24 -35 -12 -31 L2 -24',null,6,'#ffbf5c');
  path('M-41 -8 Q0 1 40 -10 L43 10 H-44Z','#9a402e',3);
  path('M-42 4 C-65 -13 -82 -1 -52 13 Q-6 34 52 12 C80 -6 56 -11 43 0 Q6 12 -42 4Z','#ffb344',4.4);
  star(1,0,15,GOLD,6,.56,2.7);dot(1,0,3,'#c16536');pop()
}
function sauce(x,y,s,a,i){
  place(x,y,s,a);
  box(0,6,36,57,12,i?'#ff354d':GOLD,3.9);
  path('M-14 -19 L-10 -28 L-5 -28 L-3 -44 H4 L6 -28 H12 L15 -19Z',MILK,3.2);
  box(0,-18,33,10,4,'#f77534',3);
  box(0,8,33,26,6,MILK,2.4);txt(i?'K':'M',0,7,18,i?'#ec284c':'#bb6416','Titan');
  line(-10,-10,-10,-4,3.6,'#fff7');pop()
}
function outlaw(x,y,i,t,winner,stain){
  place(x,y);facePlayer(i);
  const dy=4*sin(t*4+i),k=i?-1:1;
  place(0,dy);
  mascots[i](0,3,1.06,.04*sin(t*6),t,winner?'joy':stain?'panic':'mad',false,k);
  cowboyHat(-5,-45,1.04,-.13+.045*sin(t*4));
  path('M0 11 C-28 -3 -15 24 -41 7 Q-29 35 0 17 Q29 35 41 7 C18 24 28 -3 0 11Z','#6a3b2a',3.3);
  if(stain>0){
    const col=i?GOLD:RED;
    place(0,0,stain,.13);star(0,1,59,col,10,.61,3,INK,.28);
    for(let k of [-1,1]){
      oval(k*13,-1,10,14,MILK,2.6);dot(k*13,-1,5,INK);dot(k*45,-32,6,col,2.7)
    }
    oval(0,22,6,8,INK);
    pop()
  }
  sauce(57*k,21-(winner?24:0),.9,winner?-.24*k:.21*k,i);fist(46*k,33-(winner?24:0),1.17);
  pop();pop()
}
function cactus(x,y,s,a){
  place(x,y,s,a);
  path('M-10 34 V11 Q-38 11 -36 -19 Q-26 -30 -23 -15 Q-24 -1 -10 -1 L-10 -37 Q0 -52 10 -37 L10 -15 Q21 -13 22 -28 Q28 -38 35 -27 Q37 0 10 0 L10 34Z','#47b078',3.4);
  line(-3,-31,-3,24,3.6,'#b8f06e');daisy(3,-38,.55,.2);pop()
}
function quickDraw(){
  return {
    id:'draw',resultY:76,name:'Sauce Draw',call:'SAUCE DRAW!',hint:'Tap only when it says DRAW!',
    weird:true,shared:true,field:true,waitForGo:true,trim:'#9a444a',colors:['#de5d37','#ffbc44'],
    food(x,y,s,a,t){sauce(x-25,y,s*1.32,a-.26,1);sauce(x+25,y,s*1.32,.24-a,0);cowboyHat(x,y-17,s*.77,-.13)},
    cue:1.74+Math.random()*1.54,fake:['MEOW!','HONK!','BURP!','YAWN!'][floor(Math.random()*4)],
    pressed:[null,null],due:false,early:false,first:Infinity,faked:false,
    init(){},
    input(g,e){
      if(!isDown(e)||this.pressed[g.i]!==null)return;
      const time=g.contactTime??playTime;
      this.pressed[g.i]=time;
      if(this.first===Infinity){
        this.early=!this.due;this.first=time;
        band.sound(this.early?'bounce':'squirt')
      }
    },
    step(){
      if(!this.faked&&playTime>this.cue*.52){this.faked=true;band.sound(this.fake==='HONK!'?'honk':this.fake==='MEOW!'?'meow':'boing')}
      if(!this.due&&playTime>this.cue&&this.first===Infinity){this.due=true;this.goTime=playTime;band.sound('draw')}
      if(this.first!==Infinity&&playTime>this.first+.037){
        const a=this.pressed[0]??Infinity,b=this.pressed[1]??Infinity;
        if(abs(a-b)<.027){fieldDraw();return}
        const i=a<b?0:1;
        band.sound('splat');finishTable(this.early?1-i:i)
      }else if(playTime>this.cue+1.68-this.heat*.91)fieldDraw()
    },
    resultText(i){
      if(roundWin!==i)return this.early?'JUMPED!':'SAUCED!';
      if(this.early)return 'FREE POINT!';
      return round(1000*max(0,this.first-this.goTime))+' ms!'
    },
    drawField(done){
      const t=clock,show=this.due&&this.first===Infinity,bluff=this.faked&&playTime<this.cue*.52+.42;
      const sand='#ffbf65';
      rect(-170,-272,340,544,sand);
      for(let j=0;j<70;j++){
        const x=sin(j*33)*155,y=cos(j*15)*262;
        oval(x,y,3+j%7,1+(j%2),'#bb534639')
      }
      for(const k of [-1,1]){
        place(0,0,k,0,k);
        path('M-170 -272 H170 V-225 L90 -240 L50 -223 L-170 -232Z','#db7140');
        path('M-170 -247 Q-31 -268 170 -247 V-236 Q-31 -253 -170 -237Z','#9e4235');
        cactus(127,104,.84,.11);cactus(-118,197,.73,-.12);
        pop()
      }
      for(let i=0;i<2;i++){
        const win=done&&roundWin===i,stain=done&&roundWin===1-i?backOut(clamp((elapsed-.16)*8)):0;
        outlaw(0,i?-168:168,i,t,win,stain)
      }
      if(!done){
        const word=show?'DRAW!':bluff?this.fake:'WAIT...';
        for(let i=0;i<(landscape?1:2);i++){
          place(0,landscape?0:i?-46:46,1,.04*sin(t*7));facePlayer(i);
          if(show)star(0,0,landscape?119:69,GOLD,15,.68,4,INK,t*1.7);
          box(0,4,landscape?192:210,64,12,'#9d422b',4.2);
          box(0,0,landscape?192:210,59,12,show?MINT:bluff?'#ff8d64':'#fff0c6',4);
          for(const k of [-1,1])dot(k*(landscape?84:92),0,3.9,INK);
          txt(word,0,-1,show?40:31,INK,'Titan',landscape?153:166);pop()
        }
      }else if(roundWin>=0){
        const s=roundWin?-1:1,z=clamp(elapsed*5.5);
        if(elapsed<.4){
          const col=roundWin?RED:GOLD;
          for(let j=0;j<16;j++){
            const d=z-j*.038;if(d<0)continue;
            dot(lerp(landscape?0:55,0,d)+5*sin(t*29+j),s*lerp(148,-168,d),9-j*.33,col,1.5)
          }
        }
        fieldBurst(0,-168*s,elapsed-.17,roundWin?RED:GOLD)
      }
    }
  }
}

// Waffle curling. Drag *toward* the bullseye to set the direction and power.
// Both shots are revealed together. Speed falls linearly under dry friction.
function waffle(x,y,s){
  place(x,y,s);
  dot(0,5,78,'#bc6632',4.2);dot(0,0,78,'#ffb638',4);
  dot(0,-2,70,'#ffdd71',3.4,'#d58532');
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    if(i*i+j*j>11)continue;
    box(i*18,j*18-1,13,13,3,'#b65c27');
    box(i*18,j*18+1,12,10,3,'#ef9b38')
  }
  pop()
}
function butterStone(x,y,i,angle=0,s=1){
  place(x,y,s,angle);facePlayer(i);
  dot(1,4,24,'#3a223d5f');
  dot(0,0,24,team[i],3.5);dot(0,-1,18,MILK,2);
  butter(0,-4,-.1,.805);
  pop()
}
function waffleCurl(){
  const friction=405,home=194;
  return {
    id:'waffle',resultY:182,rule:'Slide your butter closest to center',name:'Waffle Curling',call:'GET CLOSE!',hint:'Drag toward center • Lift to lock',
    weird:true,shared:true,field:true,trim:'#a55f39',colors:['#ff7743','#ffd75c'],
    food(x,y,s,a,t){waffle(x,y,s*.68);butter(x+sin(t*5)*21,y,sin(t*5)*.12,s)},
    stones:[],rolling:false,startTime:0,hit:-1,hitX:0,hitY:0,limit:4.8,
    tx:(Math.random()<.5?-1:1)*(21+Math.random()*43),
    tune(k){this.limit-=k*2.24;this.tx+=Math.sign(this.tx)*32*k},
    init(g){
      this.stones[g.i]={sign:g.i?-1:1,x:0,y:g.i?-home:home,vx:0,vy:0,turn:0,held:false,locked:false,dx:0,dy:0,power:0}
    },
    input(g,e,x,y){
      const o=this.stones[g.i];
      if(o.locked||this.rolling)return;
      if(e==='cancel'){o.held=false;o.power=0;return}
      if(isDown(e)){o.sx=x;o.sy=y;o.held=true}
      if(!o.held)return;
      // A touch can start anywhere in your half. The local forward direction
      // keeps an accidental backward tug from firing the pat toward yourself.
      const dx=x-o.sx,dy=-o.sign*max(0,(o.sy-y)*o.sign),d=hypot(dx,dy)||1;
      o.power=clamp(d*1.94,0,352);
      o.dx=dx/d;o.dy=dy/d;
      if(e==='up'){
        o.held=false;
        if(o.power<34||abs(dy)<12){o.power=0;return}
        o.locked=true;band.sound('clack')
      }
    },
    dist(o){return hypot(o.x-this.tx,o.y)},
    step(dt){
      const [a,b]=this.stones;
      if(!this.rolling){
        if(playTime<this.limit&&(!a.locked||!b.locked))return;
        if(!a.locked&&!b.locked){fieldDraw();return}
        this.rolling=true;this.startTime=playTime;
        for(const o of this.stones){
          if(!o.locked)continue;
          const v=sqrt(2*o.power*friction);
          o.vx=o.dx*v;o.vy=o.dy*v
        }
        band.sound('skate')
      }
      const steps=Math.ceil(dt*150),h=dt/steps;
      for(let j=0;j<steps;j++){
        for(const o of this.stones){
          const v=hypot(o.vx,o.vy);
          if(!v)continue;
          const q=max(0,1-friction*h/v);
          o.x+=o.vx*h*(q+1)*.5;o.y+=o.vy*h*(q+1)*.5;o.turn+=h*o.sign*v*.007;
          o.vx*=q;o.vy*=q;
          for(const key of ['x','y']){
            const m=key==='x'?144:246;
            if(abs(o[key])>m){
              o[key]=Math.sign(o[key])*m;o['v'+key]*=-.72;band.sound('rail')
            }
          }
        }
        const dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy)||.001;
        if(d<48){
          const nx=dx/d,ny=dy/d,closing=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
          if(closing>0){
            const force=.91*closing;
            a.vx-=force*nx;a.vy-=force*ny;b.vx+=force*nx;b.vy+=force*ny;
            this.hitX=(a.x+b.x)/2;this.hitY=(a.y+b.y)/2;this.hit=playTime;band.sound('smack',2)
          }
          const apart=(48.01-d)*.5;
          a.x-=apart*nx;a.y-=apart*ny;b.x+=apart*nx;b.y+=apart*ny
        }
      }
      if(playTime-this.startTime<2&&this.stones.some(o=>hypot(o.vx,o.vy)>1))return;
      const delta=this.dist(a)-this.dist(b);
      if(a.locked&&b.locked&&abs(delta)<2.5){fieldDraw();return}
      finishTable(a.locked&&(!b.locked||delta<0)?0:1)
    },
    resultText(i){return this.stones[i].locked?round(this.dist(this.stones[i]))+' mm':'TOO SLOW!'},
    drawField(done){
      const t=clock;
      gingham(-170,-272,340,544,31,'#ffe8ce','#fa667173');
      box(0,0,303,523,65,'#e6b471',4);
      box(0,-4,293,509,62,'#fff2cd',3,'#c46e48');
      for(let i=-3;i<=3;i++)line(i*42,-193,i*42,193,3,'#d6973b21');
      for(let k of [-1,1]){
        line(-134,k*144,134,k*144,3,'#b47142');
        for(let j=-5;j<=5;j++)line(j*24,k*138,j*24,k*(144-(j%2?4:14)),2.4,'#b47142')
      }
      waffle(this.tx,0,1.17);dot(this.tx,0,62,'#ffffff55',4,MILK);
      target(this.tx,0,33,t);
      for(const [i,o] of this.stones.entries()){
        if(!this.rolling){
          if(o.held&&o.power>=15){
            const x=o.x+o.dx*o.power,y=o.y+o.dy*o.power;
            const near=hypot(x-this.tx,y)<26;
            for(let j=0;j<o.power;j+=15)dot(o.x+o.dx*j,o.y+o.dy*j,4,team[i],2);
            dot(x,y,23,near?'#9bee8bcb':'#ffffff94',3.5);dot(x,y,6,team[i],2.5)
          }
          if(!o.held){
            if(!o.locked){
              const a=atan2(-o.y,this.tx),d=49+wave(t,1.84)*12;
              arrow(cos(a)*d,o.y+sin(a)*d,1,a,team[i])
            }
            place(landscape?90:0,0);
            fieldCue(i,landscape?176:231,o.locked?'LOCKED!':'DRAG IN',team[i],16,115);pop()
          }
          const left=1-clamp(playTime/this.limit);
          box(0,o.sign*254,140,10,5,INK);if(left)box((left-1)*67,o.sign*254,134*left,5,3,left>.3?GOLD:RED)
        }
        if(done&&i===roundWin)twinkles(t,o.x,o.y,42,41,5);
        butterStone(o.x,o.y,i,o.turn)
      }
      if(this.hit>0)fieldBurst(this.hitX,this.hitY,playTime-this.hit+(done?elapsed:0),GOLD)
    }
  }
}

function frog(x,y,s,a,t,col,snap=false){
  place(x,y,s,a);
  for(const k of [-1,1]){
    oval(k*33,17,18,24,col,3.8,INK,-k*.65);
    place(k*32,37,k,.13*k,1);
    path('M-9 -5 Q13 -10 16 -2 Q18 3 10 3 Q18 11 10 12 Q2 15 1 9 Q-12 13 -9 -5Z',col,3);pop()
  }
  oval(0,12,35,32,col,4);
  oval(0,22,27,20,MILK,2.5);
  oval(0,-6,47,32,col,4);
  for(const k of [-1,1]){
    dot(k*23,-28,21,col,3.8);
    dot(k*23,-29,15,MILK,2.7);
    dot(k*21,-33,8,INK);dot(k*22-2,-36,2.8,MILK);
    oval(k*32,4,8,4,'#ff7095')
  }
  dot(-4,-10,2,INK);dot(4,-10,2,INK);
  if(snap)oval(0,6,14,12,INK);
  else path('M-20 1 Q0 22 20 1',null,4);
  pop()
}
function lily(x,y,s,a){
  place(x,y,s,a);
  path('M-6 5 L-44 -7 C-38 -74 67 -37 43 14 C26 61 -46 42 -44 2Z','#299379',3.8,'#12646d');
  path('M0 7 L-41 -10 C-29 -63 67 -37 39 12 C20 48 -43 37 -40 4Z','#83dc5c');
  path('M-21 -24 Q0 -36 17 -22',null,4,'#c8f883');pop()
}
function frogFeast(){
  return {
    id:'frogs',resultY:82,rule:'First frog to eat two flies wins',name:'Tongue Tied',weird:true,shared:true,field:true,call:'EAT TWO!',
    hint:'Slide • Lift to catch flies',trim:'#0b8578',colors:['#53d6fd','#34b768'],
    food(x,y,s,a,t){frog(x,y,s,a,t,MINT);fly(x+51,y-42,.81,t,.32)},
    frogs:[],x:0,from:0,phase:Math.random()*TAU,live:0,limit:8.6,
    tune(k){this.limit-=k*3.24},
    init(g){this.frogs.push({x:0,count:0,fire:-3,trying:false,latched:false,held:false})},
    input(g,e,x){
      const f=this.frogs[g.i];
      if(e==='cancel'){f.held=false;return}
      if(e==='down')f.held=true;
      if(!f.held)return;
      if(playTime-f.fire>.32)f.x=clamp(x,-126,126);
      if(e==='up'){
        f.held=false;
        if(playTime-f.fire>=.32&&playTime>=this.live-.08){
          f.fire=playTime;f.trying=true;f.latched=false;band.sound('tongue')
        }
      }
    },
    resultText(i){return i===roundWin?'YUM!':'FLY BYE!'},
    step(){
      if(playTime>=this.live){
        this.x=sin((playTime-this.live)*(2.54+.75*this.heat)+this.phase)*115;
        const hits=[];
        for(const [i,f] of this.frogs.entries()){
          if(!f.trying||playTime-f.fire<.104)continue;
          f.trying=false;
          const miss=abs(this.x-f.x);
          if(miss<44)hits.push({i,miss})
        }
        if(hits.length){
          hits.sort((a,b)=>a.miss-b.miss);
          const tie=hits.length===2&&abs(hits[0].miss-hits[1].miss)<3;
          const choice=hits[0].i;
          const f=this.frogs[choice];
          if(!tie){f.count++;f.latched=true;f.snag=this.x;band.sound('gulp')}
          else band.sound('boing');
          this.live=playTime+.39;
          this.phase+=PI*.913;
          this.frogs.forEach(item=>item.trying=false);
          if(f.count===2){finishTable(choice);return}
        }
      }
      if(playTime>this.limit){
        const [a,b]=this.frogs;
        if(a.count===b.count){fieldDraw();return}
        finishTable(a.count>b.count?0:1)
      }
    },
    drawField(done){
      const t=clock;
      rect(-170,-272,340,544,shade(-272,272,'#2fcba7','#3cc7ec'));
      for(let i=0;i<24;i++){
        const x=sin(i*9.17)*149,y=232*cos(i*13.2);
        oval(x,y,12+wave(t+i,.71)*12,4,null,2.8,'#fff5')
      }
      for(let k of [-1,1]){
        lily(k*143,k*111,1.13,.54*k);daisy(k*140,k*106,.97,t*.24);
        lily(k*142,-k*239,.86,-1.2*k);lily(k*89,-k*264,.72,2*k)
      }
      for(let j=0;j<15;j++)dot((j-7)*21,0,2.8,'#eef7bb97');
      for(const [i,f] of this.frogs.entries()){
        const s=i?-1:1,tt=playTime-f.fire+(done?elapsed:0),snap=tt<.32;
        const z=tt<.104?tt/.104:1-clamp((tt-.145)/.17);
        const cy=168-12*z;
        place(0,0,1,i?PI:0);
        const x=s*f.x;
        lily(x,cy+9,.99,t*.18);
        frog(x,cy,.81+z*.08,.04*sin(t*5+i),t,team[i],snap);
        if(snap){
          const end=lerp(cy+5,0,z);
          line(x,cy+6,x,end,17);line(x,cy+6,x,end,11,'#ff7599');
          dot(x,end,10,'#ff7599',2.7);
          if(f.latched)fly(x,end,.72,t,.5)
        }else if(!done){
          for(let m=0;m<6;m++)dot(x,106-m*16,2.9,team[i],1.5)
        }
        pop();
        const u=1-clamp(playTime/this.limit);
        box(0,s*252,175,10,5,INK);if(u)box(84*(u-1),s*252,168*u,5,3,u<.3?RED:GOLD);
        place(0,s*227);
        box(0,0,76,26,13,INK);
        for(let j=0;j<2;j++)star(j*32-16,0,10,f.count>j?GOLD:'#8c718b');pop();
        if(playTime<1.7&&!done&&!f.held&&f.fire<0)fieldCue(i,84,'LIFT TO EAT',team[i],15,128)
      }
      if(!done&&playTime>=this.live){
        const x=this.x;
        oval(x,12,29,10,'#30538863');
        star(x,0,38,GOLD,10,.81,2.7,INK,t);
        fly(x,0,1.12,t,.21*sin(t*6))
      }
    }
  }
}

// Long Dogs is a simultaneous-turn grid. Test both noses against the same
// occupied cells before advancing either player. The whole tail stays solid.
function houndHead(x,y,s,a,t,i,hurt=false){
  place(x,y,s,a);
  for(let k of [-1,1]){
    place(k*18,-1,k,k*(.28+.09*sin(t*12)),1);
    path('M-8 -12 C-1 -22 9 -20 13 -5 Q23 20 8 23 Q0 26 -2 11Z',i?'#1c7775':'#a74925',3.6);
    pop()
  }
  oval(0,1,23,23,team[i],3.8);
  for(let k of [-1,1]){
    if(hurt){
      line(9*k-4,-11,9*k+4,-3,3.6);line(9*k-4,-3,9*k+4,-11,3.6)
    }else{
      oval(9*k,-6,7,9,MILK,2.7);oval(9*k,-8,3.6,5,INK);dot(9*k-1,-9,1.5,MILK)
    }
  }
  oval(0,15,6,11,'#ff608a',2.5);
  for(let k of [-1,1])oval(k*6,10,9,7,MILK,2.4);
  oval(0,4,7,5,INK);oval(-2,2,2,1,MILK);
  pop()
}
const dogDir=[[0,-1],[1,0],[0,1],[-1,0]];
function dogDash(){
  const offset=1+floor(Math.random()*3);
  return {
    id:'dogs',rule:'Dodge both tails and the walls',name:'Long Dogs',call:'DON’T CRASH!',hint:'Swipe to steer on your side',
    shared:true,field:true,weird:true,trim:'#432477',colors:['#ea6fc1','#7555db'],
    food(x,y,s,a,t){
      place(x,y,s,a);houndHead(-33,0,1.01,-.16,t,0);houndHead(33,0,1.01,.16,t,1);pop()
    },
    dogs:[],tick:1.17,turns:0,interval:.263,
    tune(k){this.tick-=.43*k},
    init(g){
      const s=g.i?-1:1;
      this.dogs[g.i]={dir:g.i?2:0,queue:[],anchor:null,steps:[5,6,7].map(y=>({x:offset*s,y:y*s})),hit:false}
    },
    input(g,e,x,y){
      const dog=this.dogs[g.i];
      if(e==='cancel'){dog.anchor=null;return}
      if(isDown(e))dog.anchor={x,y};
      if(!dog.anchor)return;
      const dx=x-dog.anchor.x,dy=y-dog.anchor.y;
      if(hypot(dx,dy)>15){
        const want=abs(dx)>abs(dy)?dx>0?1:3:dy>0?2:0;
        const prev=dog.queue.at(-1)??dog.dir;
        if(dog.queue.length<2&&want%2!==prev%2){dog.queue.push(want);band.sound('yip',g.i)}
        dog.anchor={x,y}
      }
      if(e==='up')dog.anchor=null
    },
    ahead(dog,dir){
      const [dx,dy]=dogDir[dir],head=dog.steps[0],x=head.x+dx,y=head.y+dy;
      const hit=abs(x)>5||abs(y)>8||this.dogs.some(other=>other.steps.some(cell=>cell.x===x&&cell.y===y));
      return {x,y,hit}
    },
    step(){
      if(playTime<this.tick)return;
      this.turns++;this.interval=max(.132,.264-.079*this.heat-.0037*this.turns);this.tick+=this.interval;
      const next=this.dogs.map(d=>{
        d.dir=d.queue.shift()??d.dir;
        return this.ahead(d,d.dir)
      });
      const meet=next[0].x===next[1].x&&next[0].y===next[1].y;
      this.dogs.forEach((d,i)=>{
        d.hit=meet||next[i].hit;
        if(!d.hit)d.steps.unshift(next[i])
      });
      const [a,b]=this.dogs;
      if(a.hit||b.hit){
        band.sound('bonk');
        if(a.hit&&b.hit)fieldDraw();else finishTable(a.hit?1:0)
      }else if(this.turns%4===0)band.sound('tick')
    },
    resultText(i){return i===roundWin?'TOP DOG!':'BONK!'},
    drawField(done){
      const t=clock,step=29.8;
      rect(-170,-272,340,544,'#8d6adb');
      for(let y=-8;y<=8;y++)for(let x=-5;x<=5;x++){
        box(x*step,y*step,step-.8,step-.8,4,(x+y)%2?'#473579':'#503a89')
      }
      for(let k of [-1,1]){
        for(let i=-5;i<=5;i++)dot(i*step,k*263,3.3,team[k===1?0:1]);
        for(let i=-8;i<=8;i++)dot(k*166,i*step,2.4,MILK)
      }
      for(const [i,dog] of this.dogs.entries()){
        const col=team[i],pts=dog.steps,head=pts[0];
        c.beginPath();for(const p of pts)c.lineTo(p.x*step,p.y*step);
        finish(null,26,INK);finish(null,19,col);
        pts.slice(1).forEach(({x,y},j)=>{
          dot(x*step,y*step,4.1,j%2?'#ffffff99':i?'#1ba17c':'#eb8d31')
        });
        const tip=pts.at(-1);
        if(!done)heart(tip.x*step,tip.y*step,13,RED);
        const dir=dog.queue[0]??dog.dir,here=this.ahead(dog,dir);
        const dx=head.x*step,dy=head.y*step;
        if(!done){
          if(here.hit)star(dx,dy,28,RED,10,.66,2.2,INK,t*5);
          else arrow(here.x*step,here.y*step,.74,(dir-1)*PI*.5,col)
        }
        houndHead(dx,dy,.537,dir*PI*.5,t,i,dog.hit);
        if(dog.hit)fieldBurst(dx,dy,elapsed,RED);
        if(!done&&playTime<1.12&&!dog.queue.length)fieldCue(i,72,'SWIPE TO TURN',col,15,160);
        if(!done&&here.hit&&playTime>1.12)fieldCue(i,212,'TURN!',GOLD,18,95)
      }
    }
  }
}
