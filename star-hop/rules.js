'use strict';
const decks = {
  mix: {
    name: 'Mario Mix', hint: 'Describe items, worlds and moves without saying the answer.',
    cards: `Super Mushroom|Fire Flower|Ice Flower|1-Up Mushroom|Super Star|Gold Coin|Green Shell|Red Shell|Blue Shell|Banana Peel|Question Block|Brick Block|Warp Pipe|Flagpole|Lava|Double Jump|Ground Pound|Wall Jump|Long Jump|Triple Jump|Fireball|Invisible Block|Secret Exit|Rainbow Road|Mushroom Kingdom|Peach’s Castle|Bowser’s Castle|Ghost House|Airship|Underwater Level|Desert World|Snow World|Cloud Platform|Moving Platform|Coin Block|Power Moon|Power Star|Star Coin|Red Coins|Checkpoint Flag|Extra Life|Game Over|Boss Battle|Castle|Drawbridge|Spikes|Cannon|Trampoline|Treasure Chest|Magic Paintbrush|Tanooki Suit|Super Leaf|Cape Feather|Cat Suit|Penguin Suit|Propeller Mushroom|Mega Mushroom|Mini Mushroom|Golden Mushroom|Wonder Flower|Elephant Fruit|Bubble Flower|Drill Mushroom|Boomerang Flower|POW Block|P Switch|Dash Panel|Go-Kart|Finish Line|Item Box|Lightning Bolt|Speed Boost|Super Bell|Metal Cap|Wing Cap|Secret Tunnel|Waterfall|Quicksand|Conveyor Belt|Haunted Mansion|Yoshi’s Island|Dinosaur Egg|Plumber|Overalls|Mustache|Princess|Goomba Stomp|Spin Jump|Coin Rush|Floating Island|Warp Zone|Koopa Shell|Shell Jump|Sewer|Volcano|Race Track|Magic Wand|Invincibility|Fire Bar|Ice Block|Time Limit|Castle Door|Falling Platform|Bonus Room|Star World|Rolling Boulder|Green Pipe|Hammer Suit|Triple Bananas|Save Point|Mushroom House|Toad Town|Delfino Plaza|New Donk City`
  },
  race: {
    name: 'Kart Race', hint: 'Give clues about racing, items and Mario Kart tracks.',
    cards: `Rainbow Road|Banana Peel|Green Shell|Red Shell|Blue Shell|Triple Mushrooms|Golden Mushroom|Speed Boost|Drifting|Jump Ramp|Glider|Go-Kart|Motorcycle|Finish Line|First Place|Last Place|Final Lap|Photo Finish|Item Box|Star Power|Lightning Bolt|Coin|Grand Prix|Time Trial|Battle Mode|Balloon Battle|Mushroom Cup|Flower Cup|Star Cup|Special Cup|Shell Cup|Banana Cup|Double Dash|Rocket Start|Mini-Turbo|Shortcut|Off-Road|Pit Stop|Flat Tire|Steering Wheel|Bumper|Skid Marks|Trophy|Checkered Flag|Starting Line|Countdown|Reverse|Spin Out|Crash|Overtake|Traffic Cone|Oil Slick|Tunnel|Raceway|Hairpin Turn|Underwater Racing|Anti-Gravity|Hang Glider|Slipstream|Triple Red Shells|Triple Bananas|Super Horn|Boomerang|Fire Flower|Feather|Coin Box|Double Item Box|Ghost Racer|Shy Guy Falls|Moo Moo Meadows|Coconut Mall|Toad’s Turnpike|Bowser’s Castle|Peach Beach|Yoshi Circuit|Mario Circuit|Donut Plains|Cheese Land|Choco Mountain|Baby Park|Wario Stadium|Daisy Cruiser|Koopa Cape|Maple Treeway|Royal Raceway|Toad Harbor|Dolphin Shoals|Sweet Sweet Canyon|Cloudtop Cruise|Sunshine Airport|Excitebike Arena|Music Park|Mario Kart Stadium|Water Park|Winning Streak|Victory Lap|Podium|Speedometer|Engine|Rearview Mirror|Gas Pedal|Wheelie|Trick Jump|Brakes`
  },
  act: {
    name: 'Act It Out', hint: 'No talking! Mime the action for the guesser.',
    cards: `Throw a fireball|Slip on a banana|Drive a kart|Climb a flagpole|Grab a coin|Dodge a shell|Jump over lava|Slide down a pipe|Hit a block|Grow giant|Shrink tiny|Fly with a cape|Stomp a bug|Put on overalls|Twirl a mustache|Wave a flag|Win a race|Lose a race|Drift around a turn|Throw a boomerang|Swim underwater|Freeze solid|Jump like a frog|Waddle like a penguin|Climb like a cat|Swing a hammer|Open a treasure chest|Sneak past a ghost|Ride a dinosaur|Throw a banana|Blow a bubble|Skate on ice|Jump on a trampoline|Dig a tunnel|Float with a balloon|Put on a crown|Ride a motorcycle|Fall asleep|Slide down a hill|Catch a star|Walk on hot sand|Fire a cannon|Fly a plane|Lift a heavy rock|Balance on a rope|Run in slow motion|Turn invisible|Flap your wings|Eat a mushroom|Dodge lightning|Blow a whistle|Throw a snowball|Play tennis|Kick a soccer ball|Paddle a boat|Fix a pipe|Open a castle gate|Spin in circles|Climb a ladder|Hide in a shell|Play the drums|Bounce a ball|Swing a golf club|Read a map|Put on a helmet|Build a snowman|Climb a tree|Swat a fly|Take a victory bow|Hatch from an egg|Chase a butterfly|Walk like a robot|Crawl like a turtle|Catch a fish|Race a friend|Do a double jump|Drive backwards|Tiptoe past a monster|Tip over a tower|Float like a ghost|Toss a pizza|Drink a potion|Shovel snow|Swing on a vine|Peel a banana|Ride a roller coaster|Pop a balloon|Blow a kiss|Wiggle like a worm|Plant a flower|Lasso a star|Steer a ship|Unlock a door|Hop on one foot|Trip over a rock|Hold up a trophy`
  }
};
for (const deck of Object.values(decks)) deck.cards = deck.cards.split('|');

function shuffle(items) {
  const bag = [...items];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[j], bag[i]] = [bag[i], bag[j]];
  }
  return bag;
}

const powers = {
  star: {name:'Star', effect:'2 points', points:2},
  life: {name:'1-UP', effect:'+6 seconds', seconds:6},
  ice: {name:'Ice', effect:'Freeze 5s', seconds:5}
};

class Round {
  constructor(deck, seconds, previous = []) {
    const cards = decks[deck].cards;
    this.bag = [...shuffle(cards.filter(c => previous.includes(c))),
                ...shuffle(cards.filter(c => !previous.includes(c)))];
    this.time = seconds * 1000;
    this.answers = [];
    this.score = 0;
    this.freeze = 0;
    this.bonuses = [];
    this.draw();
  }
  draw() {
    this.word = this.bag.pop();
    this.power = '';
    // The second card is special, then every third card. Each set has all three.
    if (this.answers.length % 3 === 1) {
      if (!this.bonuses.length) this.bonuses = shuffle(Object.keys(powers));
      this.power = this.bonuses.pop();
    }
  }
  tick(ms) {
    const frozen = Math.min(this.freeze, ms);
    this.freeze -= frozen;
    this.time = Math.max(0, this.time - (ms - frozen));
  }
  answer(correct) {
    if (!this.word || !this.time) return;
    const power = correct && powers[this.power];
    const points = correct ? (power?.points || 1) : 0;
    if (power && this.power === 'life') this.time += power.seconds * 1000;
    if (power && this.power === 'ice') this.freeze += power.seconds * 1000;
    this.score += points;
    const entry = {word:this.word, power:this.power, correct, points};
    this.answers.push(entry);
    this.draw();
    return entry;
  }
}

// Screen normal relative to gravity. Works in either landscape direction and portrait.
class Tilt {
  reset() {
    this.armed = false;
    this.levelSince = null;
  }
  read(beta, gamma, now) {
    if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return;
    const z = Math.cos(beta * Math.PI / 180) * Math.cos(gamma * Math.PI / 180);
    if (Math.abs(z) < .32) {
      if (this.levelSince == null) this.levelSince = now;
      if (now - this.levelSince >= 120) this.armed = true;
    } else {
      this.levelSince = null;
      if (this.armed && Math.abs(z) > .65) {
        this.reset();
        return z < 0 ? 'yes' : 'pass';
      }
    }
  }
}
if (typeof module !== 'undefined') module.exports = {decks, powers, Round, Tilt};
