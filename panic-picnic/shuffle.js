'use strict';
// Keep the regular games and the bosses on separate rotations. A short
// run should get further through the collection, even with three misses.
for(const set of Object.values(mixes)){
  set.regular=set.list.filter(g=>!g.shared&&!g.boss);
  set.bosses=set.list.filter(g=>g.boss);
  set.tables=set.list.filter(g=>g.shared)
}
const soloOpeners=new Set([
  'pluck','soda','fly','flush','brush','find','teeth','ants','peas','toast',
  'moon','static','id','bigfoot','spook','phone','sort','ads','xray','trim',
  'sofa','gran','itch','spot','snap','mummy','flock','mug',
  'tune','rain','flip','buy','tears','aerobics','bite','lift','vamp'
]);
// Change what the player's hand has to do, as well as the setting.
const gestures=new Map();
for(const [kind,ids] of Object.entries({
  swipe:'pluck dunk chop moon sort trim sofa mummy mime flip ice dive',
  tap:'soda ants phone ads rails juggle buy bleep',
  time:'fly stack jump loo bird bigfoot gran trash',
  hold:'puff toot disco snap knock eyeball',
  slide:'toast circus xray song spot nope stilts tune rain tears lift',
  trace:'flush brush worm static spook itch',
  drag:'teeth neck paci yoga wires hide rewind',
  look:'find choir peas id hats flock mug vamp bite aerobics'
}))for(const id of ids.split(' '))gestures.set(id,kind);

let soloBossDeck=[],soloSong=0,nextRotation;
function rotationKey(boss){
  // Up to 11 draws from the same collection as All Games. Boss Rush
  // shares its boss lineup too. Each themed collection keeps its place.
  const group=mix==='eleven'||mix==='rush'?'all':mix;
  return group+(boss?'Bosses':'')
}
function soloCount(boss){
  const list=prefs.rotation?.[rotationKey(boss)];
  return Array.isArray(list)?list.length:0
}
function dealSolo(boss){
  const pool=boss?mixes[mix].bosses:mixes[mix].regular;
  const bag=boss?soloBossDeck:deck;
  // This bag protects a long run that straddles two saved rotations.
  if(!bag.length)bag.push(...pool);
  const record={...prefs.rotation},key=rotationKey(boss),history=boss?'recentBosses':'recent';
  const recent=Array.isArray(record[history])?record[history]:[];
  const saved=Array.isArray(record[key])?record[key]:[];
  const seen=new Set(saved.filter(id=>pool.some(g=>g.id===id)));
  let choices=bag.filter(g=>!seen.has(g.id));
  if(!choices.length){seen.clear();choices=bag}

  // Preferences can narrow the remaining cards, never force a repeat.
  function prefer(test){
    const subset=choices.filter(test);
    if(subset.length)choices=subset
  }
  const previous=games.find(g=>g.id===recent.at(-1));
  const avoid=recent.slice(-min(boss?3:16,floor(pool.length/2)));
  prefer(g=>g.id!==previous?.id);
  prefer(g=>g.id!==lastId);
  prefer(g=>!avoid.includes(g.id));
  if(!boss&&roundNo===1){
    prefer(g=>soloOpeners.has(g.id));
    prefer(g=>packFor(g)!==record.lastOpening)
  }
  if(!boss&&roundNo>1&&roundNo<=4){
    const opening=recent.slice(1-roundNo).map(id=>games.find(g=>g.id===id)).filter(Boolean).map(packFor);
    prefer(g=>!opening.includes(packFor(g)))
  }
  if(previous){
    prefer(g=>packFor(g)!==packFor(previous));
    if(!boss)prefer(g=>gestures.get(g.id)!==gestures.get(previous.id))
  }
  if(Math.random()<.55)prefer(g=>!prefs.cleared.includes(g.id));
  const game=choices[floor(Math.random()*choices.length)];
  bag.splice(bag.indexOf(game),1);
  if(!boss&&roundNo===1){
    record.lastOpening=packFor(game);
    soloSong={tv:0,fun:1,classic:2,weird:3}[record.lastOpening]
  }
  seen.add(game.id);record[key]=[...seen];
  record[history]=[...recent.slice(boss?-2:-15),game.id];
  nextRotation=record;
  return game
}
// Quitting during the countdown shouldn't count as playing the game.
function rememberSolo(){
  if(!nextRotation)return;
  prefs.rotation=nextRotation;nextRotation=null;save()
}
