'use strict';
// All games can be sampled from the start. Stars are souvenirs, never locks.
const specialGames=[
  {factory:pieFight}, {factory:noodleTug}, {factory:eggHockey,weird:true}, {factory:shootout,weird:true},
  {factory:quickDraw,weird:true}, {factory:waffleCurl,weird:true},
  {factory:frogFeast,weird:true}, {factory:dogDash,weird:true},
  {factory:snowBrawl,fun:true}, {factory:baoBash,fun:true},
  ...[paintDuel,playChicken,puffVolley,toadCode,drumBattle,sugarSpin].map(factory=>({factory,fun:true})),
  ...[cowBeam,planetPool,hotRodents,tapeSwap,foodBall,dustStorm,lobsterLeague,closeUp].map(factory=>({factory,tv:true}))
].map(({factory,weird=false,fun=false,tv=false})=>({...factory(),factory,weird,fun,tv}));
function packFor(g){return g.tv?'tv':g.fun?'fun':g.weird?'weird':'classic'}
function gameList(id){
  const fromPack=g=>packFor(g)===id;
  return [...games.filter(g=>fromPack(g)&&!g.boss), ...games.filter(g=>fromPack(g)&&g.boss), ...specialGames.filter(fromPack)]
}
const packs={classic:gameList('classic'),weird:gameList('weird'),fun:gameList('fun'),tv:gameList('tv')};
// The channel number is also its number in the practice book.
const collection=[...packs.classic,...packs.weird,...packs.fun,
  ...packs.tv.filter(g=>g.id!=='finale'),...packs.tv.filter(g=>g.id==='finale')];
const mixes={
  all:{title:'ALL GAMES',list:collection,best:'bestAll'},
  tv:{title:'ODD TV',list:packs.tv,best:'bestTV'},
  eleven:{title:'UP TO 11',list:collection,best:'bestEleven'},
  fun:{title:'FUNHOUSE',list:packs.fun,best:'bestFun'},
  rush:{title:'BOSS RUSH',list:games.filter(g=>g.boss),best:'bestRush'},
  weird:{title:'EXTRA WEIRD',list:packs.weird,best:'bestWeird'},
  classic:{title:'CLASSICS',list:packs.classic,best:'best'}
};
let mix='all',pagePack='weird',practiceRank=0;
const rankSpeed=[0,3,6,10];
function personalBest(){return prefs[mixes[mix].best]||0}
function chooseMix(id,remember=false){
  if(!Object.hasOwn(mixes,id))id='all';
  mix=id;pagePack=practicePack();
  if(remember){
    prefs.mix=mix;save();
    // A bookmarked theme shouldn't undo a later choice on refresh.
    if(window.location){
      const url=new URL(location.href);
      if(url.searchParams.has('mix')){
        url.searchParams.set('mix',id);
        history.replaceState(history.state,'',url)
      }
    }
  }
}
function practicePack(){return Object.hasOwn(packs,mix)?mix:'tv'}
function elevenBadge(x,y,s,a,t){
  place(x,y,s,a);
  for(let k of [-1,1])bolt(32*k,-10,.85,k*.72);
  star(0,0,36,'#fe4567',10,.79,3.5,INK,t*.46);
  dot(0,0,23,INK);txt('11',0,1,29,GOLD,'Titan',34);
  pop()
}
function mixToggle(x,y){
  const id='mix';
  control(id,'Game mix: '+mixes[mix].title,x,y,207,46,()=>go('mix'));
  place(x,y+(heldButton===id?3:0));
  box(0,3,203,39,21,INK,3.5);box(0,0,203,39,21,MILK,3.5);
  if(mix==='tv')teleBuddy(-79,3,.222,-.085,clock,'grin',false);
  else if(mix==='classic')frank(-79,1,.29,-.15,0);
  else if(mix==='fun')raccoon(-79,0,.275,-.06,0,'joy',false);
  else if(mix==='eleven')elevenBadge(-79,0,.365,0,clock);
  else if(mix==='rush')crown(-79,0,.51,-.12);
  else if(mix==='weird')eggGhost(-79,3,.271,-.08,0);
  else {place(-80,0,.69);path('M-15 -10 L-9 -10 Q0 -10 5 6 L10 10 H16 M-15 10 H-10 Q-6 10 -3 5 M4 -6 L8 -10 H16 M10 -16 L16 -10 L10 -4 M10 4 L16 10 L10 16',null,5);pop()}
  txt(mixes[mix].title+(mix==='all'?'  '+collection.length:''),0,0,17,INK,'Titan',129);
  place(80,0);path('M-8 -4 H8 L0 6Z',INK,1.5);pop();
  if(release.newer)star(99,-12,11,RED,8,.83,2);
  pop()
}
function mixPanel(){
  const {h,bg,full,up}=menuStage();
  place(0,-up);park(clock,bg,full,h*.58+up);pop();pop();
  const order=['all','tv','fun','weird','classic','rush','eleven'],cols=landscape?2:1;
  const pitch=landscape?75:76,rows=Math.ceil(order.length/cols),height=160+rows*pitch;
  overlayBase('GAME MIX',height,landscape?656:346);
  for(const [j,id] of order.entries()){
    const data=mixes[id],y=108-height/2+pitch*floor(j/cols),chosen=mix===id;
    const x=landscape&&!(order.length%2&&j===order.length-1)?(j%2-.5)*309:0;
    control('mix-'+id,data.title,x,y,293,71,()=>{chooseMix(id,true);go('menu')});
    place(x,y+(heldButton==='mix-'+id?3:0));
    const col={all:'#a4eeeb',tv:'#8ad8fc',fun:'#ffb68c',weird:'#d9baff',classic:'#a4eeeb',rush:'#ff9d99',eleven:'#fb99da'}[id];
    capsule(0,0,292,67,chosen?GOLD:col,heldButton==='mix-'+id,19);
    if(id==='all'){dill(-102,0,.4,.13,clock);frank(-118,1,.42,-.23,clock)}
    else if(id==='tv')teleBuddy(-111,4,.396,-.083,clock,'grin',false);
    else if(id==='fun')raccoon(-111,-1,.48,-.08,clock,'grin',false);
    else if(id==='eleven')elevenBadge(-111,0,.66,-.09,clock);
    else if(id==='rush')goose(-109,4,.239,.12,clock);
    else if(id==='weird')eggGhost(-109,5,.423,-.17,clock);
    else frank(-109,1,.446,-.23,clock);
    txt(data.title,4,-11,21,INK,'Titan',182);
    const best=prefs[data.best]||0;
    const description=id==='eleven'?'11 rounds • 3 bosses':data.list.length+(id==='rush'?' bosses':' games');
    txt(description+(best&&id!=='eleven'?'   •   Best '+best:''),4,14,16,INK,'Fredoka',175);
    if(chosen){dot(115,0,16,INK);place(115,0,.67);path('M-11 0 L-3 8 L12 -9',null,6,MILK);pop()}
    pop()
  }
  const y=height/2-49;
  pill('mix-done','BACK',-93,y,104,47,MILK,()=>go('menu'),20);
  const update=release.newer?'GET v'+release.newer:'v'+release.build+' • '+release.label;
  pill('update',update,59,y,173,47,release.newer?GOLD:MINT,checkRelease,16);
  pop()
}
const stickerArt={
  ...weirdStickers,...funStickers,...midwayArt,...tvStickers,...sportArt,
  snow(){snowFighter(0,4,.595,-.15,0,0,'mad',false,true)},
  bao(){sumoBun(0,2,.61,-.07,0,1)},
  draw(){cowboyHat(0,5,.486,-.14)},
  waffle(){waffle(0,0,.402);butter(1,-2,-.21,.9)},
  frogs(){frog(0,0,.49,.07,0,MINT,false)},
  dogs(){houndHead(0,2,.97,-.15,0,0)},
  hockey(){egg(0,0,.58,-.13,0,'shock')},
  kick(){football(0,0,26,0)},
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
  control(id,g.name,x,y,w,h,()=>{practiceIndex=collection.indexOf(g);practiceRank=0;go('details')});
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
function packTabs(x,y,w){
  place(x,y);
  const tabs=['classic','weird','fun','tv'],span=w/tabs.length;
  for(const [j,id] of tabs.entries()){
    const x=(j-(tabs.length-1)*.5)*span,selected=pagePack===id;
    control('page-'+id,'Show '+mixes[id].title,x,0,span-2,46,()=>{
      pagePack=id;band.sound('whoosh')
    });
    box(x,3,span-6,40,20,INK,3.4);
    box(x,0,span-6,40,20,selected?GOLD:MILK,3.4);
    txt(id==='weird'?'WEIRD':mixes[id].title,x,0,14,INK,'Titan',span-12);
    if(completed(packs[id]))star(x+span/2-11,-15,10,GOLD,5,.54,2,INK,.24)
  }
  pop()
}
function tablePortal(x,y,w,h){
  pill('goto-tables','TABLE GAMES',x,y,w,h,MINT,()=>{tableReturn='practice';tablePage=defaultTablePage(pagePack);go('tables')},20,
    x=>{egg(x,0,.385,.1,clock,'shock')})
}
function practice(){
  const wide=landscape, list=packs[pagePack],regular=list.filter(g=>!g.shared),shared=list.filter(g=>g.shared);
  const {h,bg,full,up}=menuStage(wide);
  place(0,-up);park(clock,bg,full,h*.61+up,pagePack);pop();
  const cleared=collection.reduce((sum,g)=>sum+Number(prefs.cleared.includes(g.id)),0);
  const count=(x,y)=>{
    box(x,y,94,32,17,INK,champions?3:0,GOLD);
    if(champions)crown(x-32,y+1,.478,-.09);
    else star(x-32,y,10,GOLD);
    txt(cleared+'/'+collection.length,x+11,y,17,champions?GOLD:MILK,'Titan',61)
  };
  if(wide){
    smallButton('back','Back to title',-345,38,backIcon,()=>go('menu'));
    shout('PRACTICE',-232,h*.25,32,GOLD,240,-.06);count(-166,37);
    packTabs(-228,h*.407,284);
    txt('2 PLAYERS ONLY',-232,h*.562,17,INK,'Fredoka',231,4,MILK);
    if(shared.length>2)tablePortal(-232,h*.747,218,66);
    else shared.forEach((g,j)=>token(g,-232,h*(.686+.176*j),197,54));
    const cols=regular.length<=9?3:regular.length<=16?4:5,rows=Math.ceil(regular.length/cols);
    regular.forEach((g,i)=>token(g,129+(i%cols-(cols-1)/2)*88,h/2+(floor(i/cols)-(rows-1)/2)*84,71))
  }else{
    smallButton('back','Back to title',-161,38,backIcon,()=>go('menu'));
    shout('PRACTICE',-21,38,31,GOLD,204,-.038);count(133,38);
    packTabs(0,93,342);
    const rows=Math.ceil(regular.length/4),span=min(rows===5?94:107,(h-284)/rows);
    const size=min(span-11,75),start=129+size/2+(h-281-rows*span)*.47;
    regular.forEach((g,i)=>{
      const n=min(4,regular.length-floor(i/4)*4);
      token(g,(i%4-(n-1)/2)*87,start+floor(i/4)*span,size)
    });
    const row=h-118;
    box(0,row,208,30,15,INK);txt('2 PLAYERS ONLY',0,row,16,MILK,'Titan',192);
    if(shared.length>2)tablePortal(0,row+62,294,58);
    else shared.forEach((g,j)=>token(g,(j-(shared.length-1)/2)*178,row+62,shared.length===1?223:166,59))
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
    const rank=game.boss?practiceRank:0;
    const preview={rand:randomSource(practiceIndex+5),level:min(6,rankSpeed[rank]),rank,t:game.id==='dive'?clock:clock%1,u:0,after:0,result:null};
    game.init(preview);game.draw(preview)
  }
  pop();
  txt(game.hint,0,126,22,INK,'Fredoka',308);
  if(prefs.cleared.includes(game.id))star(146,-138,20,GOLD,5,.55,3,INK,.13);
  pop()
}
function details(){
  const wide=landscape,g=collection[practiceIndex],{h,bg,full,up}=menuStage(wide);
  pagePack=packFor(g);
  place(0,-up);park(clock,bg,full,h*.646+up,pagePack);pop();
  smallButton('back','Back to practice',wide?-346:-161,36,backIcon,()=>go('practice'));
  const x=wide?188:0;
  const top=h*(wide?.163:.112);
  if(g.boss){
    shout('RANK',x-110,top,23,GOLD,76,-.055);
    for(let j=0;j<4;j++){
      const selected=j===practiceRank,dx=x-40+j*59,id='rank'+j;
      smallButton(id,'Boss rank '+(j+1),dx,top,()=>{
        txt(''+(j+1),0,0,24,INK,'Titan');
        if(selected)crown(0,-21,.58,-.11)
      },()=>{practiceRank=j;band.sound('bubble',j*2)},selected?GOLD:MILK,22);
      buttons.get(id).setAttribute('aria-pressed',String(selected))
    }
  }else shout(g.shared?'SHOWDOWN':'PRACTICE',x,top,wide?34:36,GOLD,257,-.042);
  sampleCard(g,wide?-146:0,h*(wide?.5:.407));
  const y=h*(wide?.371:.717);
  for(const k of [-1,1])smallButton('switch'+k,k===1?'Next game':'Previous game',x+k*111,y,k===1?forwardIcon:backIcon,()=>{
    practiceIndex=(practiceIndex+k+collection.length)%collection.length;practiceRank=0
  },MILK,24);
  box(x,y,124,39,21,INK);txt((practiceIndex+1)+' / '+collection.length,x,y,22,MILK,'Lilita');
  if(!g.shared)pill('playone','1 PLAYER',x,h*(wide?.586:.837),264,52,GOLD,()=>start('practice'),22);
  pill('playpair','2 PLAYERS',x,h*(wide?g.shared?.67:.79:g.shared?.869:.93),264,52,MINT,()=>makeReady(true),22);
  pop()
}
