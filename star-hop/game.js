'use strict';
const $ = selector => document.querySelector(selector);
let deck = 'parks', seconds = 60, round, state, last, frame, lockUntil;
let audio, sound = true, listening = false, motion = false;
let lastTick, countdown, wakeLock;
const tilt = new Tilt();
const seen = Object.fromEntries(Object.keys(decks).map(id => [id, []]));

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem('hop-'+key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('hop-'+key, JSON.stringify(value)); } catch {}
}
const picture = $('.panorama');
const root = document.documentElement;
function paint(id) {
  if (picture.dataset.scene === id) return;
  const [sky,,ground,ink,accent] = postcards.themes[id];
  for (const [name,value] of Object.entries({sky,ground,ink,accent})) {
    root.style.setProperty('--'+name,value);
  }
  $('meta[name="theme-color"]').content = sky;
  picture.dataset.scene = id;
  picture.innerHTML = postcards.render(id);
}
function show(id) {
  paint(id === 'play' ? round.source : deck);
  const frame = id === 'home' ? $('.hero') : $('#'+id+' .vista');
  frame.prepend(picture);
  state = id;
  for (const m of document.querySelectorAll('main')) m.hidden = m.id !== id;
  $('nav').hidden = id !== 'home';
  window.scrollTo(0,0);
}
function unlock() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume().catch(()=>{});
  } catch {}
}
// Short, distinct sound effects let the guesser hear the result without looking.
function fx(from, to, duration = .12, delay = 0) {
  if (!sound || !audio) return;
  const at = audio.currentTime + delay;
  const tone = audio.createOscillator(), gain = audio.createGain();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(from, at);
  tone.frequency.exponentialRampToValueAtTime(to, at + duration);
  gain.gain.setValueAtTime(.001,at);
  gain.gain.exponentialRampToValueAtTime(.32,at+.01);
  gain.gain.exponentialRampToValueAtTime(.001,at+duration);
  tone.connect(gain).connect(audio.destination);
  tone.start(at);
  tone.stop(at + duration);
}
sound = load('sound', true);
$('#sound').setAttribute('aria-pressed',sound);
$('#sound').onclick = () => {
  sound = !sound;
  save('sound',sound);
  $('#sound').setAttribute('aria-pressed',sound);
  unlock();
  fx(600,1000);
};
$('#help').onclick = $('#how').onclick = () => { $('#rules').showModal(); $('#rules').scrollTop = 0; };
$('#ok').onclick = () => $('#rules').close();
function pick(button) {
  for (const other of button.parentNode.children) other.setAttribute('aria-pressed',other === button);
}
function selectDeck(id) {
  deck = id;
  paint(deck);
  $('.caption span').textContent = decks[id].name;
  $('.caption use').setAttribute('href','art.svg#'+id);
  pick($('[data-deck="'+id+'"]'));
  save('deck',id);
}
function selectGroup(group, id = groups[group][0]) {
  pick($('[data-group="'+group+'"]'));
  $('.decks').replaceChildren();
  for (const key of groups[group]) {
    const button = document.createElement('button');
    button.dataset.deck = key;
    button.style.setProperty('--tint',postcards.themes[key][0]);
    button.innerHTML = '<svg aria-hidden="true"><use href="art.svg#'+key+'"/></svg>'+
      '<span>'+decks[key].name+'<small>'+decks[key].cards.length+' cards</small></span>';
    button.onclick = () => selectDeck(key);
    $('.decks').append(button);
  }
  selectDeck(id);
}
for (const group of Object.keys(groups)) {
  const button = document.createElement('button');
  button.dataset.group = group;
  button.textContent = group;
  button.onclick = () => selectGroup(group);
  $('.groups').append(button);
}
const saved = load('deck','parks');
const savedGroup = Object.keys(groups).find(name => groups[name].includes(saved));
if (savedGroup) selectGroup(savedGroup,saved);
else selectGroup('Our Trip');
for (const choice of document.querySelectorAll('[data-time]')) {
  choice.onclick = () => {
    seconds = Number(choice.dataset.time);
    pick(choice);
  };
}
$('.setup').addEventListener('click',e => {
  if (e.target.closest('[data-deck],[data-group],[data-time]')) {
    unlock();
    fx(380,620,.08);
  }
});

function sensorHint() {
  $('.gestures').hidden = !motion;
  $('#sensor').textContent = motion ? 'Return upright after each tilt. Tapping works too.' :
    'Friends, tap Got it or Pass. You can also use the ↓ and ↑ keys.';
}
function orientation(e) {
  if (!Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
  if (!motion) {
    motion = true;
    sensorHint();
  }
  if (state === 'countdown') {
    tilt.read(e.beta,e.gamma,performance.now());
    return;
  }
  if (state !== 'play') return;
  const action = tilt.read(e.beta,e.gamma,performance.now());
  if (action) answer(action === 'yes');
}
async function listen() {
  if (listening || !window.DeviceOrientationEvent) return;
  try {
    if (DeviceOrientationEvent.requestPermission &&
        await DeviceOrientationEvent.requestPermission() !== 'granted') return;
    window.addEventListener('deviceorientation',orientation);
    listening = true;
  } catch { /* The touch controls remain available. */ }
}
function ready() {
  unlock();
  listen();
  fx(480,900,.16);
  $('#ready .hint').textContent = decks[deck].name+' • '+decks[deck].hint;
  sensorHint();
  show('ready');
}
$('#start').onclick = $('#again').onclick = ready;
for (const back of document.querySelectorAll('main .back')) back.onclick = () => show('home');

async function keepAwake() {
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (state === 'countdown' || state === 'play') wakeLock = lock;
    else lock.release();
  } catch {}
}
function count(resume = false) {
  unlock();
  tilt.reset();
  show('countdown');
  keepAwake();
  let n = 3;
  $('#counttip').textContent = motion ? '↓ Got it!    •    ↑ Pass' : 'Friends, tap Got it or Pass';
  function step() {
    if (n) {
      $('#countdown strong').textContent = n--;
      fx(580,460,.14);
      countdown = setTimeout(step,1000);
    } else {
      fx(680,1400,.24);
      show('play');
      $('#word').style.visibility = '';
      last = performance.now();
      lockUntil = last + 250;
      lastTick = null;
      if (!resume) draw();
      else fit();
      round.revealed = true;
      updateClock();
      frame = requestAnimationFrame(loop);
    }
  }
  step();
}
$('#go').onclick = () => {
  round = new Round(deck,seconds,seen[deck]);
  count();
};
function fit() {
  if (state !== 'play') return;
  const word = $('#word');
  let low = 14, high = Math.min(160,word.clientHeight);
  while (high > low) {
    const size = Math.ceil((high+low)/2);
    word.style.fontSize = size+'px';
    if (word.scrollHeight > word.clientHeight || word.scrollWidth > word.clientWidth) high = size-1;
    else low = size;
  }
  word.style.fontSize = low+'px';
}
new ResizeObserver(fit).observe($('#word'));
document.fonts.ready.then(fit);
function bonusName(id,power) {
  return postcards.themes[id][{star:5,life:6,ice:7}[power]];
}
function draw() {
  const {word,power,score} = round;
  paint(round.source);
  const bonus = powers[power];
  const history = seen[deck];
  if (history.includes(word)) history.splice(history.indexOf(word),1);
  history.push(word);
  if (history.length >= decks[deck].cards.length) history.length = 0;
  $('#score').textContent = score;
  $('#word').textContent = word;
  $('.card').dataset.power = power;
  $('#power').textContent = bonus ? bonusName(round.source,power) + '  •  ' + bonus.effect : decks[round.source].name;
  const icon = $('.points svg').cloneNode(true);
  icon.querySelector('use').setAttribute('href','art.svg#'+(power || round.source));
  $('#power').prepend(icon);
  $('#power').className = power;
  $('#guide').textContent = decks[deck].mime ? 'Act it out • No talking!' :
    bonus ? decks[round.source].name : 'Give clues without saying the answer';
  fit();
}
function updateClock() {
  const t = Math.ceil(round.time / 1000);
  if (t !== lastTick && t <= 5 && t > 0 && !round.freeze) fx(950,840,.08);
  lastTick = t;
  $('#clock').textContent = t+'s';
  $('.clock').className = 'clock' + (round.freeze ? ' frozen' : t<=5 ? ' low' : '');
  $('#ice').textContent = round.freeze ? '❄ '+Math.ceil(round.freeze/1000) : '';
  $('.track div').style.transform = 'scaleX('+Math.min(1,round.time/(seconds*1000))+')';
}
function advance(now) {
  round.tick(Math.max(0,now-last));
  last = now;
  if (!round.time) finish();
  return !!round.time;
}
function loop() {
  const now = performance.now();
  if (state !== 'play' || !advance(now)) return;
  if (now >= lockUntil && !round.revealed) {
    $('#flash').hidden = true;
    round.revealed = true;
  }
  updateClock();
  frame = requestAnimationFrame(loop);
}
function answer(correct) {
  const now = performance.now();
  if (state !== 'play' || now < lockUntil || !advance(now)) return;
  const entry = round.answer(correct);
  tilt.reset();
  lockUntil = now + 440;
  if (correct) {
    fx(550,1150,.18);
    if (entry.power) fx(1040,1750,.25,.1);
  } else fx(350,120,.24);
  if (!round.word) return finish();
  const flash = $('#flash');
  flash.className = correct ? entry.power : 'skip';
  flash.style.setProperty('--reward',postcards.themes[entry.source][4]);
  $('#flash use').setAttribute('href','art.svg#'+(entry.power || entry.source));
  $('#flash span').textContent = !correct ? 'Pass' : entry.power ?
    bonusName(entry.source,entry.power)+' • '+powers[entry.power].effect : 'Got it!  +1';
  flash.hidden = false;
  draw();
  updateClock();
}
$('#yes').onclick = () => answer(true);
$('#pass').onclick = () => answer(false);
function stop() {
  cancelAnimationFrame(frame);
  clearTimeout(countdown);
  wakeLock?.release().catch(()=>{});
  wakeLock = null;
  $('#flash').hidden = true;
}
function pause() {
  if (state !== 'play' && state !== 'countdown') return;
  if (state === 'play' && !advance(performance.now())) return;
  stop();
  state = 'paused';
  $('#word').style.visibility = 'hidden';
  $('#paused').showModal();
}
$('#pause').onclick = pause;
$('#paused').oncancel = e => e.preventDefault();
$('#resume').onclick = () => {
  $('#paused').close();
  count(!!$('#word').textContent && !$('#play').hidden);
};
$('#end').onclick = () => { $('#paused').close(); finish(); };
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
window.addEventListener('pagehide',pause);
window.addEventListener('keydown', e => {
  if (state !== 'play' || e.repeat) return;
  if (e.key === 'Escape') pause();
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    answer(e.key === 'ArrowDown');
  }
});
function finish() {
  stop();
  fx(900,260,.5);
  const {answers,score,recap} = round;
  const key = deck+seconds;
  const old = load(key,0);
  const best = Math.max(old,score);
  save(key,best);
  $('#finish').textContent = score > old ? 'New best!' : !round.word ? 'Deck cleared!' :
    round.time ? 'Round over!' : 'Time’s up!';
  $('#total').textContent = score + (score === 1 ? ' point' : ' points');
  const got = answers.filter(a=>a.correct).length;
  $('#stats').textContent = got+' correct  •  '+(answers.length-got)+' passed  •  Best '+best+' ('+decks[deck].name+', '+seconds+'s)';
  const list = $('#history');
  list.replaceChildren();
  if (!recap.length) list.textContent = 'No guesses this time. Try again!';
  for (const a of recap) {
    const row = document.createElement('div');
    const label = document.createElement('span');
    label.textContent = a.word;
    if (deck === 'parks') {
      const stamp = $('.points svg').cloneNode(true);
      stamp.setAttribute('aria-label',decks[a.source].name);
      stamp.setAttribute('role','img');
      stamp.querySelector('use').setAttribute('href','art.svg#'+a.source);
      label.prepend(stamp);
    }
    row.append(label);
    const tag = document.createElement('b');
    if (a.unanswered) {
      row.className = 'last-card';
      tag.textContent = 'Last card';
    } else if (a.correct) {
      tag.textContent = (a.power ? bonusName(a.source,a.power)+' ' : '')+'+'+a.points;
    } else {
      tag.textContent = 'Pass';
      tag.className = 'skip';
    }
    row.append(tag);
    list.append(row);
  }
  show('results');
  list.scrollTop = 0;
}
show('home');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(()=>{});
