'use strict';
const nav=document.querySelector('nav'),safe=document.querySelector('#safe');
const announce=s=>{document.querySelector('#message').textContent=s};
let W,H,D,area,landscape=false,panes=[],buttons=new Map(),activeButtons=new Set(),heldButton=null;
let screen='menu',paused=false,clock=0,age=0,previous=0,mode='solo',speed=0,roundNo=0,lives=3,score=0;
let bossNo=0,bossesFaced=0,bossTier=0,series=[0,0],duelNo=0,duelGoal=5,picked=null;
let tableTour=false,tableDeck=[];
let deck=[],lastId='',current,boards=[],points=[0,0],ready=[false,false],winner=-1,roundWin=-1;
let phase='',elapsed=0,playTime=0,grace=0,practiceIndex=0,returnScreen='',record=false,matchSeed=0;
const pointers=new Map();
// Report the version actually executing, even in an old tab or offline.
// Check the page outside the worker's asset cache and only reload on a tap.
const release={
  build:Number(document.currentScript?.src.match(/[?&]v=(\d+)/)?.[1]),
  label:'CHECK UPDATE',newer:0,busy:false,checked:Date.now()
};
async function checkRelease(manual=true){
  if(release.busy||!window.fetch)return;
  if(manual&&release.newer&&navigator.onLine){
    const url=new URL(location.href);
    url.searchParams.set('v',release.newer);
    if(!url.searchParams.has('game')&&!url.searchParams.has('table'))url.searchParams.set('mix',mix);
    location.replace(url);return
  }
  if(!navigator.onLine){release.newer=0;release.label='OFFLINE';return}
  release.busy=true;release.checked=Date.now();release.label='CHECKING…';
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),6000);
  try{
    const response=await fetch('./?check='+release.checked,{cache:'no-store',signal:controller.signal});
    const version=Number((await response.text()).match(/picnic\.js\?v=(\d+)/)?.[1]);
    if(!response.ok||!version||version<release.build)throw Error();
    release.newer=version>release.build?version:0;
    release.label='UP TO DATE'
  }catch{
    release.label=navigator.onLine?'RETRY':'OFFLINE'
  }finally{
    clearTimeout(timeout);release.busy=false;
    if(screen==='mix')announce(release.newer?'Version '+release.newer+' available':'Version '+release.build+'. '+release.label)
  }
}
function checkOnReturn(){
  if(!document.hidden&&Date.now()-release.checked>60000)checkRelease(false)
}
window.addEventListener('pageshow',checkOnReturn);
window.addEventListener('online',()=>checkRelease(false));
document.addEventListener('visibilitychange',checkOnReturn);
function save(){try{localStorage.setItem('picnic-settings',JSON.stringify(prefs))}catch{}}
function completed(list){return list.every(g=>prefs.cleared.includes(g.id))}
let champions=completed(collection);
chooseMix(initialMix);
function fit(){
  W=canvas.clientWidth;H=canvas.clientHeight;D=min(2.5,devicePixelRatio||1);
  const width=round(W*D),height=round(H*D);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const r=safe.getBoundingClientRect();
  area={x:r.left,y:r.top,w:r.width,h:r.height};
  landscape=area.w>area.h*1.14;
  const {x,y,w,h}=area;
  // Split the usable screen into equal rectangles, with a protected pause gutter.
  if(mode==='duel'){
    const gutter=clamp(min(w,h)*.085,29,42);
    panes=landscape?
      [{x,y,w:(w-gutter)/2,h},{x:x+(w+gutter)/2,y,w:(w-gutter)/2,h}]:
      [{x,y:y+(h+gutter)/2,w,h:(h-gutter)/2},{x,y,w,h:(h-gutter)/2,flip:true}]
  }else panes=[{x,y,w,h}];
  panes.forEach(p=>{
    p.s=min(p.w/360,p.h/348,2.3);
    p.cx=p.x+p.w/2;p.cy=p.y+p.h/2;
    p.wu=p.w/p.s;p.hu=p.h/p.s
  })
}
function go(page){
  screen=page;age=0;band.focus(false);heldButton=null;pointers.clear();activeButtons.clear();
  if(page==='menu'){picked=null;tableTour=false;duelGoal=5;playTheme(mix);announce('Panic Picnic. Choose one or two players.')}
  if(page==='ready'){ready=[false,false];playTheme(mix)}
  if(page==='practice'||page==='details'||page==='tables'){picked=null;tableTour=false;duelGoal=5;playTheme(mix)}
  if(page==='over'){if(mode==='duel'){series[winner]++;ready=[false,false]}band.play('');band.sound(mode==='duel'||record?'victory':'over')}
  fit()
}
function activate(id,fn){
  if(!activeButtons.has(id))return;
  band.unlock();band.sound('click');heldButton=null;fn()
}
function control(id,label,x,y,w,h,fn){
  const m=c.getTransform();
  const ax=(m.a*x+m.c*y+m.e)/D,ay=(m.b*x+m.d*y+m.f)/D;
  const bw=max(42,(abs(m.a*w)+abs(m.c*h))/D),bh=max(42,(abs(m.b*w)+abs(m.d*h))/D);
  activeButtons.add(id);
  let b=buttons.get(id);
  if(!b){
    b=document.createElement('button');b.type='button';
    // A simultaneous two-finger tap can suppress both compatibility clicks
    // on mobile. Resolve each finger's own release, plus keyboard activation.
    b.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      band.unlock();heldButton=id;b.finger=e.pointerId;b.setPointerCapture(e.pointerId)
    });
    b.addEventListener('pointerup',e=>{
      if(b.finger!==e.pointerId)return;
      b.finger=null;
      const r=b.getBoundingClientRect();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)activate(id,b.action)
    });
    b.addEventListener('pointercancel',()=>{b.finger=null});
    b.addEventListener('click',e=>{if(e.detail===0)activate(id,b.action)});
    nav.append(b);buttons.set(id,b)
  }
  b.action=fn;
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
  const pos=[ax-bw/2,ay-bh/2,bw,bh].map(v=>round(v*10)/10).join(',');
  if(b.last!==pos){
    b.last=pos;Object.assign(b.style,{left:(ax-bw/2)+'px',top:(ay-bh/2)+'px',width:bw+'px',height:bh+'px'})
  }
}
function endButtons(){
  for(const [k,b] of buttons)if(!activeButtons.has(k)){b.remove();buttons.delete(k)}
}
function capsule(x,y,w,h,color,pressed=false,r=h/2){
  const d=pressed?1:5;
  box(x,y+d,w,h,r,INK,4.3);box(x,y,w,h,r,color,4.3);
  place(x,y);clipBox(0,0,w-5,h-5,r-2);
  box(0,h*.53,w,h*.32,r*.42,'#90264929');
  line(-w/2+h*.43,-h*.36,w/2-h*.43,-h*.36,3.2,'#ffffff78');
  pop()
}
function pill(id,label,x,y,w,h,color,fn,size=25,icon,caption){
  control(id,label,x,y,w,h+3,fn);
  const press=heldButton===id;
  place(x,y+(press?4:0),press?.98:1);
  capsule(0,0,w,h,color,press);
  if(icon)icon(-w/2+h*.59,0);
  const dx=icon?h*.27:0,span=w-(icon?h+27:26);
  txt(label,dx,caption?-9:-1,size,INK,'Titan',span);
  if(caption)txt(caption,dx,15,16,INK,'Fredoka',span);
  pop()
}
function smallButton(id,label,x,y,glyph,fn,color=MILK,r=22){
  control(id,label,x,y,2*r,2*r,fn);
  const press=heldButton===id;
  place(x,y+(press?3:0),r/22);dot(0,press?0:3,22,INK,3.5);dot(0,0,22,color,3.5);glyph();pop()
}
function speaker(){
  path('M-12 -5 H-7 L0 -11 V11 L-7 5 H-12Z',INK,1.7);
  if(prefs.music||prefs.effects)path('M5 -5 Q10 0 5 5 M10 -9 Q18 0 10 9',null,3);
  else{line(5,-4,13,4,3.5);line(5,4,13,-4,3.5)}
}
function backIcon(){path('M0 -10 L-11 0 L0 10 M-9 0 H11',null,5)}
function forwardIcon(){place(0,0,-1,0,1);backIcon();pop()}
function pauseIcon(){box(-4.5,0,6,19,2,INK);box(4.5,0,6,19,2,INK)}
function logo(y,s=1){
  place(0,y,s,-.065);
  const rows=[['PANIC',-38,84,288],['PICNIC',37,81,343]];
  // Give each letter its own baseline. Outline the *whole* lockup before filling it.
  const glyphs=[];
  for(let j=0;j<2;j++){
    const [word,base,fs,w]=rows[j];c.font=fs+'px Titan,sans-serif';
    const widths=Array.from(word,l=>c.measureText(l).width);
    const scale=w/widths.reduce((a,b)=>a+b,0);
    let x=-w/2;
    widths.forEach((gw,i)=>{
      const a=[-.085,.02,-.045,.064,.045,-.05][i]*(j?-1:1),cx=x+scale*gw/2;
      glyphs.push({x:cx,y:base+8*(cx/(w/2))**2+sin(i*4+j)*2,a,s:scale,fs,l:word[i],j});
      x+=gw*scale
    })
  }
  for(let pass=0;pass<6;pass++)for(const g of glyphs){
    place(g.x,g.y,g.s,g.a,1);
    if(pass===0)txt(g.l,0,11,g.fs,INK,'Titan',0,22);
    if(pass===1)txt(g.l,0,1,g.fs,MILK,'Titan',0,20,MILK);
    if(pass===2)txt(g.l,0,6,g.fs,INK,'Titan',0,14);
    if(pass===3)txt(g.l,0,3,g.fs,INK,'Titan',0,13);
    if(pass===4)txt(g.l,0,5,g.fs,g.j?'#eb3d4b':'#ef661e','Titan',0,5);
    if(pass===5)txt(g.l,0,-1,g.fs,g.j?shade(-30,31,'#fffef4','#ffefd4'):shade(-33,31,'#fff355','#ffba0d'),'Titan',0,4.5);
    pop()
  }
  bolt(-162,-58,.87,-.45);bolt(158,-50,.87,.63);spark(-117,-73,10);spark(107,9,11);
  pop()
}
function park(t,w,h,horizon,theme=mix){
  if(theme==='tv'){broadcastSky(t,w,h,horizon);return}
  if(theme==='eleven'){arenaLights(t,w,h,horizon);return}
  if(theme==='fun'){fairground(t,w,h,horizon);return}
  if(theme===true||theme==='weird'){weirdPark(t,w,h,horizon);return}
  const edge=horizon;
  rect(-w,0,w*2,h,shade(0,edge,'#39caee','#b2faee'));
  rays(0,edge*.64,h*2+w,18,t*.024,'#ffffff21');
  for(let i=-3;i<=3;i++){
    const cx=i*150+sin(.32*t+i)*13;
    cloud(cx,edge*(.24+.12*cos(i*3)),1.22+.34*sin(i*5),'#fffcedd9');
    cloud(cx+72,edge*(.64+.07*sin(i)),1.5,'#f9ffff')
  }
  for(let i=-4;i<=4;i++){
    const x=i*131-31;oval(x,edge+18,148,72+25*cos(i*1.65),'#4cba98',2.5,'#3baf8b')
  }
  for(let i=-6;i<=6;i++){
    const x=i*88+17,r=50+sin(i*3)*20;
    oval(x,edge+10,98,r,'#9bde4e',3,'#70c449');
    for(let j=0;j<4;j++)dot(x+j*9-18,edge-r+22+sin(j*3+i)*8,2+j%2,'#f3f97b')
  }
  rect(-w,edge-6,2*w,22,'#a8e74c');
  place(-w,edge);gingham(0,0,w*2,h,28);rect(0,0,w*2,6,'#a1173f33');pop()
}
function menuStage(wide=false){
  const s=wide?min(area.w/762,area.h/396,2.2):min(area.w/390,area.h/695,1.62),h=min(wide?484:852,area.h/s);
  const dx=area.x+area.w/2,dy=area.y+(area.h-h*s)/2;
  place(dx,dy,s);return {s,h,w:area.w/s,bg:W/s,up:dy/s,full:H/s}
}
function makeReady(fixed=false){
  picked=fixed?collection[practiceIndex]:null;duelGoal=fixed?3:5;
  mode='duel';series=[0,0];go('ready')
}
function returnToMenu(){go(tableTour?'tables':picked||mode==='practice'?'details':'menu')}
let boops=[-10,-10],offlineNotice=0;
// A card launch preserves this document for audio. Keep game assets
// relative to the game even as Back restores the arcade's address.
if(window.history?.state?.picnicLaunch){
  const base=document.createElement('base');base.href=location.href;
  document.head.prepend(base);
  window.addEventListener('popstate',event=>{
    if(!event.state?.picnicLaunch)location.reload()
  })
}
function arcadeHome(){
  if(navigator.onLine===false){offlineNotice=clock+2.1;announce('Connect to open the arcade');return}
  if(history.state?.picnicLaunch)history.back();
  else location.assign('../')
}
function menu(){
  const wide=landscape,t=clock;
  const {h,bg,up,full}=menuStage(wide);
  const horizon=h*(wide?.858:.592),hero=horizon-87;
  place(0,-up);park(t,bg,full,horizon+up);pop();
  const tilt=sin(t*1.65)*.014;
  place(wide?-167:0,0);
  place(0,h*(wide?.248:.205)+sin(t*2.6)*2,wide?.865:1,tilt);
  printArt('title',414,232,()=>logo(0));pop();
  // A fork, a fried egg and two food fugitives.
  oval(0,horizon+1,154,17,'#6a243044');
  fork(2,hero-33+sin(t*3)*5,1.24,.25+sin(t*4)*.15);
  if(mix==='tv')teleBuddy(0,hero+5+sin(t*5)*9,.88,.1*sin(t*4),t,'joy',false);
  else if(mix==='eleven')elevenBadge(0,hero-12+sin(t*5)*8,1.51,-.11,t);
  else if(mix==='fun')raccoon(0,hero+3+7*sin(t*5),.88,-.07+sin(t*4)*.08,t,'joy',false);
  else if(mix==='weird')eggGhost(0,hero+4+8*sin(t*4),.89,-.18+sin(t*5)*.08,t);
  else egg(1,hero+10+8*sin(t*4),.83,-.28+sin(t*5)*.08,t,'shock');
  for(let k of [-1,1]){
    const i=k<0?0:1,z=clamp((clock-boops[i])/.62),j=sin(z*PI);
    place(k*78,hero+6-abs(sin(t*6+i))*9-j*59,1.29,k*(.24+sin(t*5)*.058)+k*ease(z)*TAU);
    mascots[i](0,0,1,0,t+i*.72,j>.1?'joy':i?'grin':'panic',true,i?-2.6:2.6);
    if(champions){
      crown(k*9,-51,.85,k*.21);spark(k*24,-64,4+wave(t+i)*6,MILK,t)
    }
    pop();
    control('boop'+i,'Boop '+names[i],k*78,hero,120,166,()=>{
      boops[i]=clock;band.sound(i?'raspberry':'boing');playTheme(mix)
    });
    for(let j=0;j<3;j++)line(k*(149+4*j),hero+27+j*12,k*(171+j*7),hero+35+j*12,4.5,MILK);
    star(k*157,hero-57+8*sin(4*t+i),13,GOLD,5,.57,3,INK,-.4+k*t*.6);
    spark(k*141,hero-85,7+sin(t*6)*3)
  }
  pop();
  smallButton('arcade','Back to Arcade',wide?-348:-161,35,backIcon,arcadeHome);
  smallButton('audio','Sound options',wide?348:161,35,speaker,()=>{returnScreen='menu';go('audio')});
  mixToggle(wide?160:0,wide?38:32);
  place(wide?184:0,0,wide?.978:1);
  const y=wide?h*.305:horizon+(h-horizon)*.205,gap=wide?93:(h-horizon)*.276;
  function soloIcon(x){frank(x+1,0,.446,-.2,t,'grin')}
  function duoIcon(x){dill(x+15,0,.395,.2,t,'grin');frank(x-9,1,.393,-.2,t,'grin')}
  const set=mixes[mix],bossCount=set.bosses.length+' bosses';
  const solo=mix==='rush'?bossCount+' back to back':mix==='eleven'?'11 rounds • 3 bosses':set.regular.length+' games + '+bossCount;
  const duo=mix==='rush'?'Boss race • First to 5':mix==='eleven'?'11 rounds • Most points wins':'Includes '+set.tables.length+' shared boards';
  pill('solo','1 PLAYER',0,y,312,68,GOLD,()=>start('solo'),28,soloIcon,solo);
  pill('duel','2 PLAYERS',0,y+gap,312,68,MINT,makeReady,28,duoIcon,duo);
  pill('practice','PRACTICE',-85,y+gap*1.91,146,49,MILK,()=>{pagePack=practicePack();go('practice')},17);
  pill('tables','TABLE GAMES',77,y+gap*1.91,164,49,'#ffb7e4',()=>{tableReturn='menu';tablePage=defaultTablePage(mix);go('tables')},17);
  const bestY=wide?y+gap*2.59:h-25,waiting=band.waiting&&age>.35;
  if(personalBest()){
    const x=waiting?-85:0;
    box(x,bestY,138,30,16,INK);crown(x-46,bestY+2,.42);txt('BEST  '+personalBest(),x+9,bestY,18,MILK,'Lilita',90)
  }
  if(waiting){
    const x=personalBest()?77:0;
    control('wake','Tap for music',x,bestY,158,36,wakeMusic);
    box(x,bestY,158,31,16,INK);
    place(x-62,bestY+1,1,.14*sin(t*7));
    oval(-3,4,4.6,3.3,GOLD,0,INK,-.25);line(0,4,0,-9,2.7,GOLD);line(0,-9,6,-7,3,GOLD);pop();
    txt('TAP FOR MUSIC',x+11,bestY,15,MILK,'Titan',117)
  }
  pop();
  if(offlineNotice>clock){
    box(0,56,252,43,22,INK);txt('Connect to open the arcade',0,56,17,MILK,'Fredoka',229)
  }
  pop()
}
function separate(){
  const {x,y,w,h}=area,xx=x+w/2,yy=y+h/2;
  if(mode==='duel'){
    if(landscape)rect(xx-(w-panes[0].w*2)/2,y,w-panes[0].w*2,h,INK);
    else rect(x,yy-(h-panes[0].h*2)/2,w,h-panes[0].h*2,INK)
  }
}
function eachPane(draw){
  for(let i=0;i<panes.length;i++){
    const p=panes[i];
    place(p.cx,p.cy,p.s,p.flip?PI:0);
    clipBox(0,0,p.wu+.5,p.hu+.5);
    draw(i,p.wu,p.hu);pop()
  }
}
// A fixed-length score attack. Practice, a chosen duel and the table
// shuffle keep their usual rules, including when entered from Up to 11.
function eleven(){return mix==='eleven'&&mode!=='practice'&&!picked&&!tableTour}
function roundTag(){return roundNo>11?'OVERTIME':'ROUND '+roundNo+' / 11'}
function setup(){
  const t=clock;
  eachPane((i,w,h)=>{
    const y=min(h*.5,238);
    rect(-w/2,-h/2,w,h,shade(-y,y,team[i],i?'#26caaa':'#ff9a33'));
    rays(0,0,w+h,18,t*.11,'#ffffff2b');
    shout(names[i].toUpperCase(),0,-y*.783,36,MILK,300,-.04);
    txt(eleven()?'11 rounds • Most points wins!':(picked?picked.name+' • ':tableTour?'Table shuffle • ':'')+'First to '+duelGoal+' wins!',0,-y*.57,18,INK,'Fredoka',317);
    const tutorial=picked?.shared;
    oval(0,y*(tutorial?.191:.30),tutorial?54:63,10,'#45204632');
    mascots[i](0,-y*(tutorial?.178:.091)+4*sin(t*5),min(1.31,y/(tutorial?199:163)),.16*sin(t*3),t,ready[i]?'joy':'grin',true);
    if(tutorial){
      const rule=picked.rule||picked.hint;
      box(0,y*.348,320,35,18,INK);
      txt(rule,0,y*.348,18,MILK,'Fredoka',300)
    }
    if(!ready[i])pill('ready'+i,'TAP WHEN READY',0,y*.66,263,55,MILK,()=>{ready[i]=true;band.sound('ready',i);if(ready.every(Boolean))start('duel')},21);
    else shout('READY!',0,y*.66,32,MILK,300,-.08)
  });separate();
  smallButton('back',tableTour?'Back to table games':picked?'Back to practice':'Back to title',area.x+area.w/2,area.y+area.h/2,backIcon,returnToMenu,MILK,18)
}

// Duel rematches share a deck. Solo retries keep their own saved rotation.
function drawFromBag(){
  if(!deck.length){
    deck=mixes[mix].list.filter(g=>!g.boss&&!g.shared);
    for(let i=deck.length-1;i>0;i--){
      const j=floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    if(deck[deck.length-1].id===lastId)deck.unshift(deck.pop());
    if(roundNo===1){
      const originals=['pluck','soda','flush','brush','find','teeth','ants'];
      const weird=['moon','static','id','bigfoot','spook','phone','sort','ads','xray','trim'];
      const acts=['sofa','gran','itch','spot','snap'];
      const broadcast=['tune','rain','flip','buy','tears'];
      const easy=mix==='classic'?originals:mix==='weird'?weird:mix==='fun'?acts:broadcast;
      if(mix==='eleven'||mix==='all'&&prefs.cleared.some(id=>tvStickers[id]))easy.push(...originals,...weird,...acts);
      const opener=deck.findIndex(g=>easy.includes(g.id)&&g.id!==lastId);
      if(opener>=0)deck.push(deck.splice(opener,1)[0])
    }
  }
  return deck.pop()
}
function start(m){
  mode=m;paused=false;score=roundNo=speed=0;lives=3;winner=-1;points=[0,0];record=false;
  if(m!=='duel'||!series.some(Boolean)){deck=[];soloBossDeck=[];tableDeck=[];bossesFaced=0}
  duelNo=series[0]+series[1];
  if(m==='duel'&&!series.some(Boolean))bossNo=mix==='classic'?0:floor(Math.random()*mixes[mix].bosses.length);
  go('play');nextRound()
}
// Eleven audible, visible speed steps. Content can add targets or tighten
// tolerances through step seven. The last four shorten the clock further.
// Preserve the original seven levels. After that, add smaller increases
// so a long run keeps building without crushing the reaction windows.
const tempos=[1,1.114,1.228,1.342,1.456,1.57,1.684,1.714,1.744,1.774,1.804];
let pulse=0,pulses=[],levelUp=false;
function rollPulse(){
  // Only vary the tempo after the opening stretch. A small shuffled bag
  // gives both sides the same surprise and guarantees time to recover.
  if(roundNo===1)pulses=[];
  if(!speed||current.boss||mode==='practice')return 0;
  if(!pulses.length){
    pulses=[1,0,0,-1,0];
    for(let i=pulses.length-1;i>0;i--){
      const k=floor(Math.random()*(i+1));[pulses[i],pulses[k]]=[pulses[k],pulses[i]]
    }
    if(pulses.at(-1)===pulse&&pulse){
      const k=pulses.indexOf(0);pulses[k]=pulse;pulses[pulses.length-1]=0
    }
  }
  return pulses.pop()
}
// Ranks add moves of their own. Give bosses a separate clock so a fast
// mix can't rush the first fight, and ease into back-to-back fights.
const bossTempos=[.94,1.03,1.12,1.21];
function pace(){
  if(!current.boss)return tempos[speed]*(1+.065*pulse);
  if(mode==='practice')return bossTempos[bossTier];
  const fixed=mode==='duel'&&picked;
  if(fixed||mix==='rush'){
    const start=fixed?practiceRank:0;
    return min(1.33,bossTempos[start]+.02*(bossesFaced-1))
  }
  return bossTempos[bossTier]+.03*clamp(bossesFaced-4,0,4)
}
function paceLabel(){return pulse<0?'BREATHER!':pulse>0?'TURBO!':speed===10?'MAX SPEED!':'FASTER!'}
function levelBadge(x,y,up=false){
  const maxed=!pulse&&speed===tempos.length-1||pulse>0,w=up?188:104;
  place(x,y);
  box(0,2,w,30,15,INK,3);
  box(0,0,w,28,14,pulse<0?MINT:maxed?'#ff5674':GOLD,3);
  const text='LV '+(speed+1)+(up?'   '+paceLabel():'');
  txt(text,6,0,17,maxed?MILK:INK,'Titan',w-38);
  bolt(17-w*.5,-1,.46,-.17);pop()
}
function makeBoard(i,seed){
  const g={
    i,level:min(6,speed),rank:bossTier,rand:randomSource(seed),t:0,u:0,after:0,result:null,finishedAt:Infinity,
    caption:'',bits:[],duration:current.seconds,
    finish(ok,label){
      if(this.result!==null)return;
      this.result=ok;this.finishedAt=this.contactTime??playTime;this.after=0;this.caption=label||(ok?current.yes:current.no);
      if(ok&&mode==='duel'&&!current.judge)grace=min(grace,playTime+.5)
    },
    burst(x,y){
      for(let j=0;j<16;j++){
        const a=TAU*j/16,v=90+Math.random()*205;
        this.bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v-66,color:[MILK,GOLD,MINT,RED][j%4]})
      }
    }
  };
  current.init(g);return g
}
function nextRound(){
  roundNo++;
  const old=speed;
  speed=mode==='practice'?0:min(tempos.length-1,eleven()?roundNo-1:floor((roundNo-1)/(mode==='duel'?3:4)));
  levelUp=speed>old;
  const {bosses,tables:shared}=mixes[mix];
  const bossRound=eleven()?[4,8,11].includes(roundNo):roundNo%(mode==='duel'?5:6)===0;
  if(mode==='practice')current=collection[practiceIndex];
  else if(mode==='solo')current=dealSolo(bossRound||mix==='rush');
  else if(mode==='duel'&&picked)current=picked.shared?picked.factory():picked;
  else if(mode==='duel'&&tableTour)current=nextTable();
  else if(bossRound||mix==='rush')current=bosses[bossNo++%bosses.length];
  else if(mode==='duel'&&(eleven()?roundNo===3||roundNo===7:roundNo%4===3))current=mix==='classic'?shared[duelNo++%shared.length].factory():nextTable(shared);
  else current=drawFromBag();
  // A practice card can start higher. Ordinary runs always start at rank 1.
  const startingRank=current.boss&&(mode==='practice'||mode==='duel'&&picked)?practiceRank:0;
  bossTier=current.boss?min(3,startingRank+(mode==='practice'?0:bossesFaced++)):0;
  if(startingRank)speed=max(speed,rankSpeed[startingRank]);
  pulse=rollPulse();
  if(current.shared){
    current.heat=clamp(speed/(tempos.length-1)+pulse*.065);
    if(current.tune)current.tune(current.heat)
  }
  lastId=current.id;matchSeed=Math.random()*4294967296>>>0;
  boards=panes.map((_,i)=>makeBoard(i,matchSeed));
  elapsed=playTime=0;grace=Infinity;roundWin=-1;
  phase=current.shared?'table':current.boss?'boss':roundNo===1&&mode!=='practice'?'count':(levelUp||pulse)?'faster':'start';
  if(pulse)band.sound(pulse>0?'turbo':'breath');
  else if(phase==='table')band.sound(picked&&roundNo>1?'whoosh':'fanfare');
  else if(phase==='boss')band.sound('alarm');
  else if(phase==='count')band.sound('ready',0);
  else if(phase==='faster')band.sound('speed');
  else band.sound('whoosh');
  const set=floor((roundNo-1)/(mode==='duel'?5:6))+(mode==='duel'?series[0]+series[1]:0);
  // Keep a phrase going across transitions, even as a shuffle switches packs.
  const songs=mix==='classic'?['rush','bounce']:mix==='weird'?['orbit','bounce','rush']:mix==='fun'?['carnival','orbit','bounce']:mix==='tv'?['late','encore','orbit']:['late','carnival','rush','orbit','bounce'];
  const offset=mode==='solo'&&mix==='all'?soloSong:0;
  const track=eleven()&&!current.boss?'encore':current.boss?'boss':current.shared?'stadium':picked||mode==='practice'?(current.tv?'late':current.fun?'carnival':current.weird?'orbit':'rush'):songs[(set+offset)%songs.length];
  band.play(current.id==='bongo'?'':track,(current.boss?157:track==='late'?126:track==='orbit'?135:139)+min(6,speed)*8+max(0,speed-6)*3+pulse*6);pointers.clear()
}
function begin(){
  if(mode==='solo')rememberSolo();
  phase='active';elapsed=playTime=0;band.focus(current.id==='choir'||current.id==='song');band.sound(current.field?'whistle':current.id==='choir'?'click':'go');announce((boards[0].call||current.call)+' '+(boards[0].hint||current.hint));
  if(current.field)for(const p of pointers.values())current.input(p.g,'down',p.x,p.y)
}
function resolve(){
  phase='result';band.focus(false);elapsed=0;pointers.clear();
  if(boards.some(g=>g.result)&&!prefs.cleared.includes(current.id)){
    prefs.cleared.push(current.id);champions=completed(collection);save()
  }
  if(mode==='duel'){
    const [a,b]=boards;
    if(a.result&&b.result&&current.judge){
      const delta=current.judge(a,b);
      roundWin=abs(delta)<.001?-1:delta<0?0:1
    }else if(a.result&&b.result&&abs(a.finishedAt-b.finishedAt)<.048)roundWin=-1;
    else if(a.result||b.result)roundWin=a.result&&(!b.result||a.finishedAt<b.finishedAt)?0:1;
    if(roundWin>=0)points[roundWin]++;
    if(eleven()){
      if(roundNo>=11&&points[0]!==points[1])winner=Number(points[1]>points[0])
    }else if(roundWin>=0&&points[roundWin]>=duelGoal)winner=roundWin
    band.sound(roundWin===-1?'oops':'win')
  }else{
    if(boards[0].result){score++;
      if(!eleven()&&current.boss&&lives<3&&(mix!=='rush'||bossesFaced%mixes.rush.list.length===0)){lives++;boards[0].heartUp=true}
      if(current.id!=='finale')band.sound(current.boss?'victory':'win')
    }else{if(!eleven())lives--;band.sound('lose')}
    if(mode==='solo'&&score>personalBest()){prefs[mixes[mix].best]=score;save();record=true}
  }
}
function update(dt){
  if(paused)return;
  clock+=dt;age+=dt;
  if(screen!=='play')return;
  elapsed+=dt;
  if(phase==='table'||phase==='boss'||phase==='count'||phase==='faster'||phase==='start'){
    const intro=picked&&roundNo>1?(current.role?1.01:.67):1.43;
    if(elapsed>=(phase==='table'?intro:phase==='boss'||phase==='count'?1.15:phase==='faster'?.83:.435))begin();
    return
  }
  if(phase==='result'){
    for(const g of boards)g.after+=dt;
    if(elapsed>(mode==='duel'?1.05:.91)){
      if(mode==='practice'){go('details');return}
      if(lives===0||winner>=0||eleven()&&mode==='solo'&&roundNo===11){go('over');return}
      nextRound()
    }return
  }
  const rate=pace();
  playTime+=dt;
  if(current.shared){current.step(dt);return}
  for(const g of boards){
    if(g.result===null){
      const prev=g.t;g.t=playTime*rate;g.u=clamp(g.t/g.duration);
      if(current.update)current.update(g,g.t-prev);
      if(g.u>=1&&g.result===null)g.finish(false,current.timeout||"TIME'S UP!");
      if(!g.i&&g.u>.72&&floor(g.u*12)>floor(prev/g.duration*12))band.sound('tick',1)
    }else g.after+=dt;
    if(g.result===null&&playTime>=grace)g.finish(false,'TOO SLOW!')
  }
  if(boards.every(g=>g.result!==null))resolve()
}
function background(i,w,h,colors,t){
  rect(-w/2,-h/2,w,h,shade(-h/2,h/2,...colors));
  rays(0,-3,w+h,16,sin(t*.5)*.18+i,'#ffffff1f');
  const rows=min(85,h*.17);
  dots(-w/2,-h/2,w,rows,2,14,'#ffffff30');dots(-w/2,h/2-rows,w,rows,2,14,'#33133314')
}
function statusBar(i,w,h){
  const halfW=min(w/2,207),y=h/2-20,duel=mode==='duel';
  if(duel){
    box(0,y,halfW*2-24,29,16,INK);
    txt(names[i].toUpperCase(),-halfW+52,y,16,team[i],'Titan',66);
    if(eleven()){
      txt(roundTag(),7,y,16,MILK,'Titan',133);
      txt(points[i]+' PTS',halfW-48,y,16,team[i],'Titan',61);
      return
    }
    for(let j=0;j<duelGoal;j++)star(-halfW+87+(halfW*2-143)/duelGoal*(j+.5),y,10,j<points[i]?team[i]:'#675879',5,.54);
    txt(points[i]+' / '+duelGoal,halfW-44,y,16,MILK,'Lilita',48)
  }else if(mode==='solo'){
    box(0,y-4,halfW*2-24,38,19,INK);
    if(eleven()){
      txt(roundTag(),-halfW+80,y-4,16,MILK,'Titan',116);
      txt('SCORE   '+score,halfW-82,y-4,19,GOLD,'Titan',122);
      return
    }
    for(let j=0;j<3;j++)heart(-halfW+39+j*26,y-4,21,j<lives?RED:'#635376');
    txt('SCORE  '+score,19,y-4,19,MILK,'Titan',123);
    txt('LV '+(speed+1),halfW-43,y-4,17,GOLD,'Titan',51)
  }else{
    box(0,y-3,183,32,17,INK);txt('PRACTICE',0,y-3,18,MILK,'Titan',145)
  }
}
function drawBits(g){
  for(const [j,b] of g.bits.entries()){
    const t=g.after,p=1-clamp(t*1.56);if(!p)break;
    const x=b.x+b.vx*t,y=b.y+b.vy*t+218*t*t;
    if(j%2)star(x,y,9*p,b.color,5,.48,1.4,INK,t*8);
    else{place(x,y,p,t*7+j);box(0,0,6,13,1,b.color,1.5);pop()}
  }
}
const soloZoom={pluck:1.36,soda:1.43,fly:1.135,flush:1.53,brush:1.22,puff:1.17,goose:1.19,teeth:1.06,toot:1.14,moo:1.09};
function stageScale(w,h){
  if(mode==='duel')return min(1.19,w/355,(h-145)/222);
  const zoom=soloZoom[current.id]||1;
  return min(1.56,w/355*zoom,(min(660,h)-164)/222)
}
function stageY(){return mode==='duel'?-8:-16}
function roundPanel(i,w,h){
  const g=boards[i],duel=mode==='duel',t=clock;
  const half=min(h/2,330),bot=half-(duel?55:71);
  // On shorter phones, leave room for the pause button above the call.
  const top=max(-263,-half+(duel?37:clamp(half-174,37,90)));
  const callWidth=min(328,w-(!duel&&top+h/2<83?128:37));
  if(phase==='table'){tableIntro(current,i,w,h);return}
  if(phase==='boss'){
    background(i,w,h,['#ff9147','#ee205c'],t);
    const bob=3*sin(elapsed*10);
    for(let j of [-1,1])bolt(j*123,-34+7*sin(t*11),1.49,.4*j);
    if(current.bossArt)current.bossArt(t);
    else if(current.id==='moo')saucer(0,-46+bob,1.24,sin(t*8)*.16,t);
    else goose(0,-35+bob,.68,sin(t*8)*.07,t);
    place(0,-min(half-25,177));
    box(0,0,191,32,16,INK,2.5,MILK);
    txt('RANK '+(bossTier+1),-48,0,17,MILK,'Titan',70);
    for(let j=0;j<4;j++)star(2+23*j,0,10.8,j<=bossTier?GOLD:'#716584');
    pop();
    shout(eleven()&&roundNo===11?'FINAL BOSS!':'BOSS!',0,29,46,GOLD,281,-.08);
    box(0,83,235,35,17,INK);txt(current.name.toUpperCase(),0,83,23,MILK,'Titan',214);
    statusBar(i,w,h);return
  }
  if(phase==='count'||phase==='start'||phase==='faster'){
    background(i,w,h,[duel?team[i]:GOLD,duel&&i?'#12b895':'#ff804e'],t);
    const f=phase==='count';
    if(f){
      mascots[i](0,-48,1.2,sin(t*8)*.18,t,'grin',true);
      shout(eleven()?'UP TO 11!':duel?'GET READY!':'3 LIVES!',0,50,39,MILK,329,-.056);
      txt(eleven()?'11 rounds • 3 bosses • No lives lost':duel?'Quick hands, sharp timing!':'How far can you get?',0,97,21,INK,'Fredoka',320)
    }else{
      const fast=phase==='faster',p=clamp(elapsed/(fast?.83:.435));
      const match=duel&&!eleven()&&points.includes(duelGoal-1);
      const label=eleven()&&roundNo>11?'TIEBREAKER':match?'MATCH POINT':fast?paceLabel():mode==='practice'?'READY?':'ROUND '+roundNo;
      for(let j=0;j<12;j++){
        const x=((p*404+j*153)%(w+160))-w*.5-80,y=sin(j*18)*115;
        line(x,y,x+24+j*3,y,3+j%3,'#ffffff73')
      }
      place((1-ease(p*4))*-w+clamp((p-.83)/.17)**3*w,6,1,-.062);
      box(0,15,w+16,83,0,INK);
      box(0,15,w+16,73,0,pulse<0?MINT:pulse>0?'#ff6683':duel?team[i]:GOLD);
      for(let k of [-1,1])for(let j=0;j<3;j++)star(k*(169+j*39),16,11,MILK,5,.55,2,INK,t*3);
      shout(label,0,15,40,MILK,292);
      if(mode!=='practice')levelBadge(0,82,match&&!!pulse);
      if(fast){bolt(-104,-71,.9,-.45);bolt(104,-71,.9,.48)}
      place(0,-65,1.12+.14*sin(p*PI),.15*sin(t*8));
      dot(0,0,34,MILK,3.4);printArt(current.id,72,72,stickerArt[current.id]);pop();
      pop()
    }
    statusBar(i,w,h);return
  }
  background(i,w,h,current.colors,t);
  const big=stageScale(w,h),isResult=phase==='result';
  const solved=g.result!==null,delay=solved?g.after:0;
  place(0,stageY(),big);
  if(current.scene)scenery(current.scene,w/big,(h+36)/big,t);
  current.draw(g);drawBits(g);pop();
  if(!solved){
    const size=min(43,34+(h-348)*.08);
    place(0,top,1+.11*sin(PI*clamp(elapsed/.23)),-.036);
    shout(g.call||current.call,0,0,size,MILK,callWidth);pop();
    const bw=min(307,w-56),y=bot;
    txt(g.hint||(duel&&current.duelHint)||current.hint,0,y-12,20,INK,'Fredoka',bw,5,MILK);
    const width=bw-55,left=-bw/2,remaining=max(0,(g.duration-g.t)/pace());
    box(left+width/2,y+13,width,13,6,INK);
    const len=max(0,(width-6)*(1-g.u));
    if(len)box(left+3+len/2,y+13,len,6,3,g.u>.72?RED:GOLD);
    spark(left+len+2,y+13,6+sin(t*24)*1.5);
    box(bw/2-23,y+12,47,20,10,INK);
    txt((Math.ceil(remaining*10)/10).toFixed(1)+'s',bw/2-23,y+11,15,g.u>.72?'#ff9096':MILK,'Lilita',40)
  }else{
    const scale=.81+.19*backOut(clamp(delay*5));
    place(0,top,scale,-.063);shout(g.caption,0,0,35,g.result?GOLD:MILK,min(320,callWidth));pop();
    let word=g.heartUp?'+1 LIFE!':g.result?'NICE!':'OOPS!';
    if(duel)word=isResult?(roundWin<0?'DRAW!':roundWin===i?'+1 POINT!':g.result?'SO CLOSE!':'MISSED IT!'):(g.result?'DONE!':'OUT!');
    if(duel&&isResult&&roundWin>=0&&g.result&&roundWin!==i&&!current.judge){
      word=(g.finishedAt-boards[1-i].finishedAt).toFixed(2)+'s LATE'
    }
    const won=duel?roundWin===i:g.result;
    box(0,bot,185,34,17,INK);txt(word,0,bot,21,g.result?GOLD:MILK,'Titan',163);
    if(won)for(let k of [-1,1])star(k*(109+6*sin(delay*11)),bot,12,GOLD,5,.58,2.7,INK,t*5*k);
  }
  statusBar(i,w,h)
}
function playScreen(){
  const table=current.shared&&phase!=='table';
  if(table&&current.field)renderField(current);
  else if(table)tableObject(current);
  else{eachPane(roundPanel);separate()}
  const {x,y,w,h}=area,duel=mode==='duel';
  const xx=duel?table&&!landscape?x+27:x+w/2:x+w-28,yy=duel?table&&landscape?y+27:y+h/2:y+28;
  smallButton('pause','Pause',xx,yy,pauseIcon,togglePause,MILK,duel?17:19)
}
function togglePause(){
  if(screen!=='play')return;
  paused=!paused;band.pause(paused);
  if(paused){cancelInputs();announce('Paused')}
  else{band.unlock();previous=performance.now();announce('Resumed')}
}
function overlayBase(title,height=396,width=346){
  rect(0,0,W,H,'#1c10369e');
  const s=min((area.w-16)/(width+11),(area.h-16)/height,1.44);
  place(area.x+area.w/2,area.y+area.h/2,s);
  box(0,7,width,height-12,37,INK,4);
  box(0,0,width,height-12,37,MILK,4);
  shout(title,0,43-height/2,36,GOLD,310,-.044)
}
function settingsRows(base){
  const row=(key,label,y,id)=>{
    pill(id,label+(prefs[key]?'  ON':'  OFF'),0,y,272,56,prefs[key]?MINT:'#e5dced',()=>{
      prefs[key]=!prefs[key];band.set(prefs.music,prefs.effects);save();
      if(prefs[key])band.unlock();
      if(key==='effects')band.sound('boing')
    },22)
  };
  row('music','MUSIC',base,'music');row('effects','SOUNDS',base+70,'fx')
}
function pausePanel(){
  overlayBase('PAUSED',435);
  pill('resume','RESUME',0,-92,270,58,GOLD,togglePause,25);
  settingsRows(-19);
  pill('exit',mode==='practice'?'PRACTICE MENU':'END RUN',0,134,244,48,'#ff9a9c',()=>{
    paused=false;band.pause(false);returnToMenu()
  },19);pop()
}
function audioPanel(){
  const {h,bg,full,up}=menuStage();place(0,-up);park(clock,bg,full,h*.57+up);pop();pop();
  overlayBase('SOUND',349);settingsRows(-47);
  pill('audioexit','DONE',0,107,212,52,GOLD,()=>go(returnScreen),21);pop()
}
function duelResult(){
  eachPane((i,w,h)=>{
    const won=i===winner,k=1-i,half=min(245,h/2);
    background(i,w,h,[team[i],i?'#24c3d1':'#ff8745'],clock);
    if(won){place(-w/2,-h/2);confetti(age,w,h,33);pop()}
    shout(won?'YOU WIN!':i?'IN A PICKLE!':'TOASTED!',0,-half*.79,36,MILK,327,-.048);
    const y=-half*.105,scale=min(1.36,half/163);
    oval(-87,y+half*.356,55,9,'#56134f40');
    const bounce=won?12*abs(sin(clock*6)):0;
    mascots[i](-87,y-bounce,scale,(won?-.15:.22)+.08*sin(clock*5),clock,won?'joy':'dead',true);
    if(won)crown(-99,y-bounce-61*scale,scale,-.21);
    else{
      for(let j=0;j<3;j++)star(-87+cos(j*2.1+clock*4)*41,y-scale*68+sin(j*2.1+clock*4)*7,9,GOLD,5,.58,2.4,INK,clock)
    }
    box(61,y,162,108,24,INK);
    txt('YOU      THEM',61,y-34,14,MILK,'Fredoka',137);
    txt(points[i]+' - '+points[k],61,y,40,team[i],'Titan',134);
    txt('MATCHES  '+series[i]+' - '+series[k],61,y+34,15,MILK,'Lilita',130);
    if(!ready[i])pill('again'+i,'REMATCH',0,half*.666,237,52,MILK,()=>{
      if(age<.32)return;
      ready[i]=true;band.sound('ready',i);if(ready.every(Boolean))start('duel')
    },23);
    else shout('READY!',0,half*.655,32,MILK,264,-.055)
  });
  separate();
  smallButton('toMenu',tableTour?'Back to table games':picked?'Back to practice':'Back to title',area.x+area.w/2,area.y+area.h/2,backIcon,returnToMenu,MILK,18)
}
function over(){
  if(mode==='duel'){duelResult();return}
  const {h,bg,full,up}=menuStage(),k=0;
  place(0,-up);park(clock,bg,full,h*.604+up);pop();
  if(record){place(-bg/2,-up);confetti(age,bg,full,65);pop()}
  shout(eleven()?score===11?'PERFECT 11!':record?'NEW BEST!':'SHOW’S OVER!':record?'NEW BEST!':'GAME OVER',0,h*.154,46,GOLD,338,-.065);
  const y=h*.379;
  oval(0,y+88,94,12,'#37184d33');
  const hop=abs(sin(clock*6))*16;
  mascots[k](0,y-hop,1.57,-.13+sin(clock*5)*.1,clock,record||eleven()&&score>=6?'joy':'dead',true);
  if(record)crown(-23,y-hop-95,1.54,-.28);
  const label=(eleven()?score+' / 11':'SCORE  '+score)+'     BEST  '+personalBest();
  const bosses=mix==='rush',total=bosses?mixes[mix].bosses.length:mixes[mix].regular.length;
  const progress=soloCount(bosses)+' / '+total+(bosses?' bosses':' games')+' played';
  box(0,h*.584,304,74,25,INK);
  txt(label,0,h*.584-13,22,MILK,'Titan',265);
  txt('SHUFFLE   '+progress,0,h*.584+14,16,GOLD,'Fredoka',260);
  pill('replay','TRY AGAIN',0,h*.721,290,66,GOLD,()=>start('solo'),27);
  pill('title','TITLE SCREEN',0,h*.85,235,53,MILK,()=>go('menu'),20);pop()
}
function cancelInputs(){
  for(const p of pointers.values())if(p.g.result===null)current.input(p.g,'cancel',p.x,p.y);
  pointers.clear()
}
function touch(e,kind){
  e.preventDefault();
  if(screen!=='play'||paused)return;
  const warming=phase==='table'&&current.field&&!current.waitForGo&&elapsed>.35;
  if(phase!=='active'&&!warming)return;
  if(kind==='down'){
    band.unlock();
    const idx=panes.findIndex(p=>abs(e.clientX-p.cx)<p.w/2&&abs(e.clientY-p.cy)<p.h/2);
    if(idx<0||[...pointers.values()].some(q=>q.g===boards[idx]))return;
    pointers.set(e.pointerId,{g:boards[idx],pane:panes[idx]});canvas.setPointerCapture(e.pointerId)
  }
  const p=pointers.get(e.pointerId);if(!p)return;
  const {cx,cy,s,flip,wu,hu}=p.pane,gs=stageScale(wu,hu),d=(flip?-1:1)/s;
  // The art is centered between the command ribbon and the answer strip.
  p.x=(e.clientX-cx)*d/gs;p.y=((e.clientY-cy)*d-stageY())/gs;
  if(warming){
    // Remember a finger already resting on the table when the whistle blows.
    // Releasing during the intro must not shoot or score.
    if(kind==='up'||kind==='cancel')pointers.delete(e.pointerId);
    else [p.x,p.y]=fieldPoint(e.clientX,e.clientY);
    return
  }
  if(p.g.result===null){
    // Compare reactions inside a rendered frame without advancing the simulation twice.
    const dt=(e.timeStamp-previous)/1000;
    p.g.contactTime=playTime+(dt>=0&&dt<.075?dt:0);
    if(current.field)[p.x,p.y]=fieldPoint(e.clientX,e.clientY);
    current.input(p.g,kind,p.x,p.y);
    p.g.contactTime=null
  }
  if(kind==='up'||kind==='cancel')pointers.delete(e.pointerId)
}
for(const kind of ['down','up','move','cancel'])canvas.addEventListener('pointer'+kind,e=>touch(e,kind),{passive:false});
for(const kind of ['pointerup','pointercancel'])window.addEventListener(kind,()=>heldButton=null);
window.addEventListener('resize',()=>{
  const wasWide=landscape;
  cancelInputs();fit();
  if(wasWide!==landscape&&screen==='play'&&!paused)togglePause()
});
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&screen==='play')togglePause()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&screen==='play'&&!paused)togglePause();
  band.pause(document.hidden||paused);wakeMusic();previous=performance.now()
});
function paint(){
  c.setTransform(D,0,0,D,0,0);c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high';c.globalAlpha=1;
  rect(0,0,W,H,INK);activeButtons.clear();
  if(screen==='menu')menu();
  if(screen==='ready')setup();
  if(screen==='play')playScreen();
  if(screen==='over')over();
  if(screen==='audio')audioPanel();
  if(screen==='mix')mixPanel();
  if(screen==='tables')tableMenu();
  if(screen==='practice')practice();
  if(screen==='details')details();
  if(paused){activeButtons.clear();pausePanel()}
  endButtons()
}
function loop(now){
  const dt=clamp((now-previous)/1000,0,.074);previous=now;
  update(dt);paint();requestAnimationFrame(loop)
}
function boot(){
  document.querySelector('#intro').remove();
  const request=new URLSearchParams(location.search);
  const target=specialGames.find(g=>g.id===request.get('table'));
  const sample=collection.findIndex(g=>g.id===request.get('game'));
  if(target)openTable(target);
  else if(sample>=0){
    practiceIndex=sample;
    const rank=Number(request.get('rank'));
    if(collection[sample].boss&&Number.isInteger(rank))practiceRank=clamp(rank-1,0,3);
    go('details')
  }
  else go(request.has('table')?'tables':'menu');
  previous=performance.now();requestAnimationFrame(loop)
}
Promise.all(['Titan','Lilita','Fredoka'].map(font=>document.fonts.load('20px '+font))).then(boot,boot);

// From the Arcade, the document has already loaded when these scripts run.
if(window.navigator?.serviceWorker&&location.protocol==='https:'){
  const worker=document.currentScript.dataset.worker;
  const install=()=>navigator.serviceWorker.register(worker,{updateViaCache:'none'}).catch(()=>{});
  if(document.readyState==='complete')install();
  else window.addEventListener('load',install,{once:true})
}
