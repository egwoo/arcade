'use strict';
// All games can be sampled from the start. Stars are souvenirs, never locks.
const collection=[...games.filter(g=>!g.boss),...games.filter(g=>g.boss),pieFight(),noodleTug()];
const stickerArt={
  pluck(){
    for(let k of [-1,1]){dot(k*14,-11,14,MILK,2.6);oval(k*11,-8,4,6,INK)}
    path('M-10 -13 C-29 4 -23 17 -10 14 Q-2 24 9 14 C26 14 22 -3 11 -11','#ff9170',3);
    oval(9,10,5,3,INK);oval(-11,10,5,3,INK);path('M10 10 Q17 18 10 22 L13 29',null,3)
  },
  soda(){box(0,0,36,49,5,RED,3);for(let k of [-1,1])box(0,k*24,36,6,3,MILK,2.4);face(0,0,.55,'o')},
  fly(){fly(0,3,.84,1)},find(){frank(0,2,.52,0,0)},toast(){toast(0,2,.596,-.04,0);butter(6,-19,.1,.46)},
  puff(){star(0,0,32,GOLD,11,.78,2.6);face(0,0,.65,'o')},flush(){poop(0,4,.53,-.05,0,'smug')},
  brush(){tooth(0,2,.57,.07,0);spark(19,-18,9,GOLD)},
  stack(){patty(0,12,.44);bun(0,-12,.44,.06,0,'smug')},
  choir(){chick(0,0,.56,.03,0,true)},jump(){snail(1,0,.62,0)},
  teeth(){dentures(0,2,.74,-.08,0,true)},goose(){goose(0,0,.245,0,0)},
  toot(){bean(0,1,.56,-.12,0,'squint')},peas(){pea(0,1,1.3,-.15,0,'grin')},
  ants(){ant(0,0,.88,.16,0)},dunk(){donut(0,0,.74,.13,0,'grin')},
  chop(){tomato(0,1,.58,.05,0,'shock')},worm(){worm(1,3,.92,.16,0,'grin')},
  moo(){saucer(0,3,.425,-.19,0)},pie(){pie(0,5,.408,-.1,0)},noodles(){meatball(0,4,.6,.12,0)}
};
function token(g,x,y,w,h=w){
  const id='pick-'+g.id,wide=h<w;
  control(id,g.name,x,y,w,h,()=>{practiceIndex=collection.indexOf(g);go('details')});
  const held=heldButton===id;
  place(x,y+(held?3:0),held?.944:1);
  box(0,4,w,h,17,INK,3.6);box(0,0,w,h,17,g.boss?GOLD:wide?MINT:MILK,3.6);
  const iconX=wide?-w/2+31:0;
  place(iconX,0,min(w,h)/73,sin(3*clock+x)*.042);
  printArt(g.id,72,72,stickerArt[g.id]);pop();
  if(wide)txt(g.name.toUpperCase(),26,0,18,INK,'Titan',w-70);
  if(prefs.cleared.includes(g.id))star(w/2-6,-h/2+6,12,GOLD,5,.56,2.7,INK,.22);
  pop()
}
function stickerCount(x,y){
  box(x,y,149,34,17,INK);
  star(x-53,y,11,GOLD,5,.54);txt(prefs.cleared.length+' / '+collection.length,x+11,y,18,MILK,'Titan',87)
}
function practice(){
  const wide=landscape;
  const {h,bg,full,up}=menuStage(wide);
  place(0,-up);park(clock,bg,full,h*.61+up);pop();
  if(wide){
    smallButton('back','Back to title',-345,38,backIcon,()=>go('menu'));
    shout('PRACTICE',-227,h*.277,32,GOLD,240,-.06);stickerCount(-227,h*.423);
    txt('2 PLAYERS ONLY',-227,h*.558,17,INK,'Fredoka',231,4,MILK);
    for(let j=0;j<2;j++)token(collection[20+j],-227,h*(.686+.176*j),189,54);
    for(let i=0;i<20;i++)token(collection[i],-47+(i%5)*88,h/2+(floor(i/5)-1.5)*84,71)
  }else{
    smallButton('back','Back to title',-161,38,backIcon,()=>go('menu'));
    shout('PRACTICE',0,50,35,GOLD,245,-.038);
    stickerCount(0,102);
    const span=min(94,(h-293)/5);
    for(let i=0;i<20;i++)token(collection[i],(i%4-1.5)*87,h*.226+floor(i/4)*span,min(span-10,74));
    const row=h*.226+span*4+min(89,h*.105);
    box(0,row,208,30,15,INK);txt('2 PLAYERS ONLY',0,row,16,MILK,'Titan',192);
    for(let j=0;j<2;j++)token(collection[20+j],(j-.5)*178,row+63,166,59)
  }
  pop()
}
function sampleCard(game,x,y){
  place(x,y);box(0,5,339,320,34,INK,4);box(0,0,339,320,34,MILK,4);
  txt(game.name,0,-126,27,INK,'Titan',306);
  box(0,-2,310,196,21,game.colors[0],3.5);
  place(0,-2,.86);clipBox(0,0,356,223,23);rays(0,0,280,15,clock*.07,game.colors[1]+'65');
  if(game.shared)game.food(0,2+8*sin(clock*4),1.56,sin(clock*5)*.19,clock);
  else{
    const preview={rand:randomSource(practiceIndex+5),level:0,t:clock%1,u:0,after:0,result:null};
    game.init(preview);game.draw(preview)
  }
  pop();
  txt(game.hint,0,126,22,INK,'Fredoka',308);
  if(prefs.cleared.includes(game.id))star(146,-138,20,GOLD,5,.55,3,INK,.13);
  pop()
}
function details(){
  const wide=landscape,g=collection[practiceIndex],{h,bg,full,up}=menuStage(wide);
  place(0,-up);park(clock,bg,full,h*.646+up);pop();
  smallButton('back','Back to practice',wide?-346:-161,36,backIcon,()=>go('practice'));
  const x=wide?188:0;
  shout(g.boss?'BOSS':g.shared?'SHOWDOWN':'PRACTICE',x,h*(wide?.163:.112),wide?34:36,GOLD,257,-.042);
  sampleCard(g,wide?-146:0,h*(wide?.5:.407));
  const y=h*(wide?.371:.717);
  for(const k of [-1,1])smallButton('switch'+k,k===1?'Next game':'Previous game',x+k*111,y,k===1?forwardIcon:backIcon,()=>{
    practiceIndex=(practiceIndex+k+collection.length)%collection.length
  },MILK,24);
  box(x,y,124,39,21,INK);txt((practiceIndex+1)+' / '+collection.length,x,y,22,MILK,'Lilita');
  if(!g.shared)pill('playone','1 PLAYER',x,h*(wide?.586:.837),264,52,GOLD,()=>start('practice'),22);
  pill('playpair','2 PLAYERS',x,h*(wide?g.shared?.67:.79:g.shared?.869:.93),264,52,MINT,()=>makeReady(true),22);
  pop()
}
