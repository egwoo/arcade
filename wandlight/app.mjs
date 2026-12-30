import {spells,recognize,bounds} from './spells.mjs';
import {emblems,makeMagic} from './magic.mjs';
import {wandCamera} from './camera.mjs?v=2';
import {kanoWand} from './kano.mjs';
import {unlock,sound,toggle} from './effects.mjs';

const $=id=>document.getElementById(id);
const stage=$('stage'), help=$('helpPanel'), menu=$('bookmarks');
const magic=makeMagic($('magic'),$('dial'));
const earned=new Set();
let selected=0,casting=false,releaseTimer,noticeTimer,showingNotice=false;
let pointer=null, path=[], phase='search';
const camera=wandCamera({
  onFrame(point,state,track) {
    if (pointer!==null || casting || help.open) {camera.reset();return;}
    magic.point(point,['ready','draw'].includes(state));
    magic.draw(track.length?track:null);
    const next=point && state==='search'?'hold':point?state:'search';
    if (next!==phase) {phase=next;prompt();}
  },
  onStroke(track,min) {
    if (pointer!==null || casting || help.open) return false;
    if (track==='timeout') {miss('Try a shorter motion.');return false;}
    return resolve(track,min);
  },
  onStop(reason) {
    magic.point(null);
    if (pointer===null) magic.draw(null);
    if (reason) notice('Camera off',reason);
    else prompt();
  }
});

const kano=kanoWand({
  available:()=>!casting && !help.open && pointer===null && !document.hidden,
  onReady(){
    $('setup').classList.add('active');
    $('setup').querySelector('span').textContent='Kano on';
    $('setup').querySelector('use').setAttribute('href','#wand');
    prompt();
  },
  onMove(point,track) {
    const box=$('dial').getBoundingClientRect();
    const size=Math.min(box.width,box.height);
    const pixels=([x,y])=>[box.x+box.width/2+x*size/320,box.y+box.height/2+y*size/320];
    magic.point(pixels(point),!!track);
    magic.draw(track?.map(pixels) || null);
  },
  onCast(track){resolve(track,28);},
  onExit(message){
    $('setup').classList.remove('active');
    $('setup').querySelector('span').textContent='Set up wand';
    $('setup').querySelector('use').setAttribute('href','#camera');
    magic.point(null);magic.draw(null);
    if (message) notice('Bluetooth',message);
    else prompt();
  }
});
function instructions(main,sub) {
  $('instruction').textContent=main;
  $('detail').textContent=sub;
}
function prompt() {
  if (showingNotice || casting) return;
  const s=spells[selected];
  if (kano.active && pointer===null) {
    instructions('Hold the button, trace, then release.',s.hint);
  } else if (camera.active && pointer===null) {
    const hints={search:'Bring your wand tip into view.',hold:'Hold the tip still to begin…',ready:'Ready! Draw in the air, then pause.',draw:'Pause at the end to cast.'};
    instructions(hints[phase],s.hint);
  } else instructions('Trace the glowing path to cast',s.hint);
}
function notice(main,sub) {
  clearTimeout(noticeTimer);showingNotice=true;
  instructions(main,sub);
  $('announce').textContent=main+' '+sub;
  noticeTimer=setTimeout(()=>{showingNotice=false;prompt();},2250);
}
function showSpell(index) {
  const spell=spells[index];
  $('charm').textContent=spell.charm;
  $('spell').textContent=spell.name;
  $('spell').classList.toggle('long',spell.name.length>10);
  menu.querySelectorAll('button').forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===index);
    b.setAttribute('aria-label',spells[i].name+(earned.has(i)?', star earned':''));
    b.querySelector('.earned').hidden=!earned.has(i);
  });
  $('count').textContent=earned.size+' / '+spells.length;
}
function select(index) {
  clearTimeout(releaseTimer);clearTimeout(noticeTimer);
  casting=false;showingNotice=false;selected=index;
  document.body.classList.remove('casting');
  phase='search';
  pointer=null;path=[];magic.draw(null);magic.point(null);
  camera.reset();kano.reset();
  showSpell(index);
  magic.select(index);
  prompt();
}
function miss(text) {
  magic.finish(null);
  sound('miss');
  notice(text,'Try again in one smooth stroke.');
}
function resolve(points,min) {
  const result=recognize(points,min);
  if (result===null) {
    miss(bounds(points).size<min?'Make the motion a little bigger.':'The spell fizzled.');
    return false;
  }
  clearTimeout(noticeTimer);showingNotice=false;
  const first=!earned.has(result);
  earned.add(result);
  const finale=first && earned.size===spells.length;
  const seconds=finale?3.85:2.35;
  casting=true;document.body.classList.add('casting');
  magic.point(null);showSpell(result);
  magic.finish(result,finale,seconds);
  sound(result);
  const next=earned.size===spells.length?result:
    (result!==selected && !earned.has(selected))?selected:
    Array.from({length:spells.length},(_,i)=>(result+1+i)%spells.length).find(i=>!earned.has(i));
  const label=finale?'All six spells mastered!':first?'A new star for your spellbook!':'Spell cast!';
  const hint=earned.size===spells.length?'Cast any spell again.':'Next up · '+spells[next].name;
  instructions(label,hint);
  $('announce').textContent=spells[result].name+'! '+label;
  releaseTimer=setTimeout(()=>select(next),seconds*1000);
  return true;
}

spells.forEach((spell,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span class="seal"><svg viewBox="0 0 48 48">'+emblems[i]+'</svg><span class="earned"><svg><use href="#star"/></svg></span></span><span>'+spell.label+'</span>';
  b.style.setProperty('--accent',spell.color);
  b.title=spell.name+' · '+spell.hint;
  b.onclick=()=>{select(i);sound('tap');};
  menu.append(b);
});
select(0);
window.addEventListener('pointerdown',unlock,{passive:true});
stage.onpointerdown=e=>{
  if (e.button!==0 || pointer!==null) return;
  if (casting || showingNotice) select(selected);
  pointer=e.pointerId;
  stage.setPointerCapture(pointer);
  path=[[e.clientX,e.clientY]];
  camera.reset();kano.reset();magic.point(null);magic.draw(path);
  instructions('Release to cast',spells[selected].hint);
};
stage.onpointermove=e=>{
  if (pointer!==e.pointerId) return;
  const samples=e.getCoalescedEvents?.();
  for (const p of samples?.length?samples:[e]) path.push([p.clientX,p.clientY]);
};
stage.onpointerup=e=>{
  if (pointer!==e.pointerId) return;
  pointer=null;
  path.push([e.clientX,e.clientY]);
  resolve(path,Math.min(35,innerWidth*.072));
  path=[];
};
stage.onlostpointercapture=stage.onpointercancel=e=>{
  if (pointer===e.pointerId) {pointer=null;path=[];magic.draw(null);prompt();}
};

$('setup').onclick=()=>{select(selected);if (kano.active) kano.open();else camera.open();};
if (new URLSearchParams(location.search).get('wand')==='universal') {
  $('setupTitle').textContent='Universal wand';
  $('openKano').closest('.alternative').hidden=true;
  camera.open();
}
$('setupPanel').addEventListener('close',()=>{phase='search';prompt();});
$('helpButton').onclick=()=>{select(selected);help.showModal();};
help.addEventListener('close',()=>camera.reset());
for (const b of document.querySelectorAll('.close')) b.onclick=()=>b.closest('dialog').close();
window.addEventListener('keydown',e=>{
  if (e.altKey||e.metaKey||e.ctrlKey||document.querySelector('dialog[open]')) return;
  if (/^[1-6]$/.test(e.key)) {unlock();menu.children[+e.key-1].click();}
  if (e.key==='?') $('helpButton').click();
  if (e.key==='Escape') select(selected);
});
function setIcon(button,icon,label) {
  button.querySelector('use').setAttribute('href','#'+icon);
  button.title=label;button.setAttribute('aria-label',label);
}
$('volume').onclick=()=>{
  const on=toggle();setIcon($('volume'),on?'sound':'mute',on?'Mute sound':'Enable sound');
};
$('fullscreen').hidden=!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {notice('Full screen is unavailable.','Continue casting in this window.');}
};
document.addEventListener('fullscreenchange',()=>{
  const full=!!document.fullscreenElement;
  setIcon($('fullscreen'),full?'shrink':'expand',full?'Exit full screen':'Full screen');
});
