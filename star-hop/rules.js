'use strict';
const groups = {
  'Our Trip': ['parks','vacation','food','mime'],
  Disney: ['epcot','kingdom','hollywood','galaxy'],
  Universal: ['epic','islands','studios','magic'],
  More: ['movie','mix','race','act']
};
const parks = ['epcot','kingdom','epic','hollywood','islands','studios'];
const decks = {
  parks: {
    name: 'All Parks', hint: 'All six parks, shuffled together. Use the park name on each card to help give clues.'
  },
  vacation: {
    name: 'Park Life', hint: 'Describe vacation moments, from the airport to New Year’s Eve.',
    cards: `Rope drop|Lightning Lane|Express Pass|Early entry|Standby line|Park hopping|Single rider|Wait time|Virtual queue|Height check|Security check|Bag search|MagicBand|Park map|Park ticket|Wristband|Hand stamp|Ride photo|Souvenir cup|Gift shop|Pressed penny|Pin trading|Autograph book|Matching shirts|Family selfie|Mouse ears|Fanny pack|Rain poncho|Wet socks|Blister|Sunscreen|Portable charger|Dead phone|Refill station|Lost and found|Shuttle bus|Monorail|Skyliner|Ferryboat|Airport tram|Window seat|Carry-on|Boarding pass|Baggage claim|Airplane mode|Suitcase|Hotel key|Pool day|Hot tub|Sleeping in|Wake-up call|Rest day|Hotel breakfast|Room service|Pool towel|Dinner reservation|Mobile order|Food court|Fireworks|Midnight countdown|New Year’s Eve|Confetti|Orlando|Florida|Palm tree|Gift shop exit|Front row|Back row|Ride breakdown|Safety bar|Poncho weather|Photo bomb|Parade route|Restroom break|Park closing|One more ride`
  },
  food: {
    name: 'Snack Break', hint: 'Give clues about park treats, drinks and places to eat.',
    cards: `Butterbeer|Pumpkin juice|Chocolate frog|Jelly beans|Dole Whip|Turkey leg|Churro|Mickey pretzel|Ice cream bar|Popcorn bucket|Funnel cake|Candy apple|Blue milk|Green milk|Frozen lemonade|Root beer float|Cotton candy|Waffle cone|Ice cream sandwich|Pineapple juice|Cinnamon roll|Hot chocolate|Caramel popcorn|Corn dog|Nachos|Cheese sauce|Soft serve|Sprinkles|Giant donut|Frozen banana|Mac and cheese|Fish and chips|Pizza slice|Hot dog|French fries|Burger|Milkshake|Slushie|Turkey sandwich|Croissant|Baguette|Macaron|Crêpe|Gelato|Tacos|Sushi|Ramen|Egg roll|Dumplings|Bratwurst|Barbecue ribs|Garlic bread|Pancakes|Waffles|Cupcake|Brownie|Cheesecake|Chocolate mousse|The Grey Stuff|Space 220|Be Our Guest|Hollywood Brown Derby|Three Broomsticks|Leaky Cauldron|Toadstool Cafe|Honeydukes|Refillable mug|Food cart|Kids’ meal|Room service`
  },
  mime: {
    name: 'Park Charades', mime:true, hint: 'No talking! Act out a moment from the trip.',
    cards: `Buckle a lap belt|Scream on a coaster|Pose for a ride photo|Pull down a safety bar|Get soaked on a ride|Put on 3D glasses|Steer a go-kart|Dodge a dinosaur|Cast a spell|Fly on a broom|Ride a dragon|Fight with a lightsaber|Pull a sword from a stone|Fly a spaceship|Drive a safari jeep|Be a hitchhiking ghost|Swing like a pirate|Fire a cannon|March in a parade|Conduct a train|Spin in a teacup|Drop in an elevator|Row a boat|Launch into space|Shoot a laser|Jump for a coin|Breathe fire|Spin a web|Skate on ice|Do a magic trick|Scan your ticket|Measure your height|Check the wait time|Wait in a long line|Get lost on the map|Run to a ride|Tie your shoe|Hail a shuttle|Take a group selfie|Walk with sore feet|Open a stuck locker|Trade a pin|Sign an autograph|Try on mouse ears|Carry a sleepy kid|Push a stroller|Put on sunscreen|Unfold a poncho|Dodge the rain|Squeeze out wet socks|Chase a flying hat|Watch fireworks|Count down to midnight|Blow a party horn|Pop a balloon|Lick melting ice cream|Get a foam mustache|Bite a turkey leg|Share popcorn|Spill a drink|Eat a giant pretzel|Catch the last bus|Drag a heavy suitcase|Sleep on the plane|Search for luggage|Fluff a pillow|Snore in the hotel|Do a cannonball|Float in a pool|Pack a suitcase`
  },
  epcot: {
    name: 'EPCOT', hint: 'Describe rides, countries, space adventures and food around the lagoon.',
    cards: `Spaceship Earth|Giant golf ball|Cosmic Rewind|Guardians of the Galaxy|Mission: SPACE|Space 220|Test Track|Frozen Ever After|Remy’s Ratatouille Adventure|Soarin’|Living with the Land|Journey of Water|Journey Into Imagination|World Showcase|World Celebration|World Discovery|World Nature|The Seas|Club Cool|International Gateway|Friendship Boat|Skyliner|Monorail|Mexico|Norway|China|Germany|Italy|American Adventure|Japan|Morocco|France|United Kingdom|Canada|Eiffel Tower|Paris bakery|Pyramid|Viking ship|Pagoda|Red phone booth|Fish and chips|Pretzel|School bread|Baguette|Ratatouille|Frozen|Arendelle|Ice palace|Snowman|Reindeer|Finding Nemo|Aquarium|Sea turtle|Clownfish|Shark|Moana|Ocean waves|Greenhouse|Hang glider|Race car|Space station|Astronaut|Mars|Rocket launch|Time machine|Cassette tape|Dance-off|Lagoon|Fireworks|Passport stamp|Candlelight Processional`
  },
  kingdom: {
    name: 'Magic Kingdom', hint: 'Give clues about castle rides, fairy tales, pirates and parades.',
    cards: `Cinderella Castle|Main Street, U.S.A.|Adventureland|Frontierland|Fantasyland|Tomorrowland|Liberty Square|Haunted Mansion|Pirates of the Caribbean|Big Thunder Mountain|Space Mountain|Seven Dwarfs Mine Train|TRON Lightcycle Run|Jungle Cruise|It’s a Small World|Tiana’s Bayou Adventure|Peter Pan’s Flight|Mad Tea Party|Space Ranger Spin|PeopleMover|Carousel of Progress|Tomorrowland Speedway|Enchanted Tiki Room|Hall of Presidents|Country Bear Jamboree|Astro Orbiter|Magic Carpets|Be Our Guest|Starlight Parade|Fireworks|Monorail|Ferryboat|Steam train|Flying elephant|Spinning teacup|Pirate ship|Treasure chest|Skeleton|Cannonball|Hitchhiking ghost|Stretching room|Doom buggy|Crystal ball|Haunted ballroom|Mine cart|Log flume|Wild west|Lightcycle|Laser blaster|Jungle skipper|Swiss Family Treehouse|Glass slipper|Pumpkin carriage|Fairy godmother|Wishing well|Magic mirror|Poison apple|Spinning wheel|Enchanted rose|Glass dome|The Grey Stuff|Sword in the Stone|Magic lamp|Flying carpet|Neverland|Pixie dust|Mermaid|Lost boys|Castle moat|Drawbridge|Mouse ears|Parade float`
  },
  hollywood: {
    name: 'Hollywood Studios', hint: 'Give clues about movie sets, Toy Story Land and a galaxy far away.',
    cards: `Tower of Terror|Hollywood Tower Hotel|Slinky Dog Dash|Toy Story Mania|Toy Story Land|Alien Swirling Saucers|Runaway Railway|Fantasmic!|Hollywood Brown Derby|Galaxy’s Edge|Rise of the Resistance|Smugglers Run|Star Tours|Millennium Falcon|Oga’s Cantina|Droid Depot|Batuu|Black Spire Outpost|Lightsaber|Stormtrooper armor|Blue milk|Thermal detonator|First Order|Jedi training|Star Wars|Indiana Jones|Stunt show|Rolling boulder|Treasure map|Whip|Raiders of the Lost Ark|Rock ’n’ Roller Coaster|Electric guitar|Backstage pass|The Muppets|Drum solo|Toy Story|Pull string|Cowboy hat|Toy soldier|Claw machine|Pizza Planet|Building blocks|Toy box|Race track|Squeaky penguin|Spring toy|Flying saucer|Frozen sing-along|Beauty and the Beast|The Little Mermaid|The Twilight Zone|Service elevator|Lightning strike|Hotel lobby|Bellhop|Free fall|Haunted hotel|Chinese Theatre|Hollywood Boulevard|Sunset Boulevard|Walk of Fame|Red carpet|Film reel|Movie premiere|Director’s chair|Stunt double|Special effects|Animation|Water screen|Fireworks finale|New Year’s Eve`
  },
  epic: {
    name: 'Epic Universe', hint: 'Describe the portals, racing coasters, wizards, monsters and dragons.',
    cards: `Celestial Park|Stardust Racers|Constellation Carousel|Super Nintendo World|Mario Kart|Bowser’s Challenge|Mine-Cart Madness|Yoshi’s Adventure|Power-Up Band|Toadstool Cafe|Mushroom Kingdom|Peach’s Castle|Bowser’s Castle|Rainbow Road|Warp pipe|Question block|Gold coin|Green shell|Banana peel|1-Up Mushroom|Fire Flower|Super Star|Golden banana|Donkey Kong Country|Mine cart|Barrel cannon|Jungle|Isle of Berk|How to Train Your Dragon|Hiccup’s Wing Gliders|Dragon Racer’s Rally|Fyre Drill|The Untrainable Dragon|Viking village|Longboat|Fireball|Dragon egg|Night Fury|Flying lesson|Water cannon|Dark Universe|Darkmoor|Monsters Unchained|Curse of the Werewolf|Frankenstein’s castle|Mad scientist|Lightning bolt|Vampire|Full moon|Silver bullet|Spinning coaster|Ministry of Magic|Battle at the Ministry|Wizarding Paris|Fantastic Beasts|Magic wand|Floo powder|Magical elevator|Courtroom|Circus tent|Portal|Shooting star|Constellation|Comet|Dueling coasters|Fountain|Carousel|Celestial globe|Stargazing|Rocket ship`
  },
  islands: {
    name: 'Islands of Adventure', hint: 'Describe a day among dinosaurs, superheroes, storybooks and wizard shops.',
    cards: `VelociCoaster|Jurassic Park|Jurassic World|River Adventure|Camp Jurassic|Discovery Center|Pteranodon Flyers|Raptor encounter|T. rex|Velociraptor|Fossil|Dinosaur egg|Amber|Mosquito|Electric fence|Jeep|Raptor paddock|Volcano|Waterfall|Hogsmeade|Hogwarts Castle|Forbidden Journey|Hagrid’s Motorbike|Hogwarts Express|Three Broomsticks|Honeydukes|Ollivanders|Butterbeer|Sorting Hat|Quidditch|Flying car|Motorbike sidecar|Snowy rooftops|Hippogriff|Forbidden Forest|Magic wand|Owl post|Marvel Super Hero Island|Hulk Coaster|Spider-Man ride|Super strength|Spiderweb|Radioactive spider|Comic book|Gamma rays|Doctor Doom’s Fearfall|Drop tower|Toon Lagoon|Bilge-Rat Barges|Ripsaw Falls|Log ride|Whitewater raft|Soaked shoes|Skull Island|Reign of Kong|Giant gorilla|Seuss Landing|The Cat in the Hat|Green Eggs and Ham|One Fish Two Fish|High in the Sky Trolley|Truffula tree|Whoville|Striped hat|Grinchmas|The Lost Continent|Mythos|Port of Entry|Lighthouse|Upside-down loop`
  },
  studios: {
    name: 'Universal Studios', hint: 'Give clues about movie rides, Diagon Alley and the studio streets.',
    cards: `Universal globe|Studio entrance|Hollywood|New York|San Francisco|London|King’s Cross|Platform 9¾|Hogwarts Express|Diagon Alley|Escape from Gringotts|Fire-breathing dragon|Bank vault|Goblin banker|Knockturn Alley|Leaky Cauldron|Knight Bus|Magic wand|Chocolate frog|Butterbeer|Revenge of the Mummy|Ancient Egypt|Sarcophagus|Scarab beetle|Curse|Pyramid|The Mummy|Men in Black|Alien Attack|Laser gun|Flying saucer|Sunglasses|Secret agent|Memory eraser|E.T. Adventure|Flying bicycle|Phone home|Full moon|Forest|Transformers|Giant robot|Sports car|Fast & Furious|Street race|Supercharged|Minion Land|Despicable Me|Villain-Con|Banana|Yellow goggles|Freeze ray|Villain lair|Springfield|The Simpsons|Krustyland|Giant pink donut|Krusty Burger|DreamWorks Land|Shrek’s swamp|Trolls|Kung Fu Panda|Noodle shop|Bourne Stuntacular|Stunt driver|Horror Make-Up Show|Fake blood|Movie set|Camera crew|3D glasses|Blues Brothers|New York taxi|Shark attack`
  },
  magic: {
    name: 'Wizarding World', hint: 'Describe magical objects, spells, places and treats across all three parks.',
    cards: `Hogwarts|Hogsmeade|Diagon Alley|Knockturn Alley|Ministry of Magic|Gringotts|Hogwarts Express|Platform 9¾|King’s Cross|Knight Bus|Flying car|Flying motorbike|Floo powder|Portkey|Broomstick|Invisibility cloak|Sorting Hat|Magic wand|Elder Wand|Time-Turner|Marauder’s Map|Golden Snitch|Quidditch|Bludger|Quaffle|Gryffindor|Slytherin|Hufflepuff|Ravenclaw|House points|House Cup|Great Hall|Floating candles|Moving staircase|Talking portrait|Room of Requirement|Chamber of Secrets|Forbidden Forest|Whomping Willow|Shrieking Shack|The Burrow|Three Broomsticks|Leaky Cauldron|Honeydukes|Ollivanders|Butterbeer|Chocolate frog|Cauldron cake|Pumpkin pasty|Every Flavour Beans|Owl post|Howler|Daily Prophet|Spellbook|Potion|Cauldron|Polyjuice Potion|Liquid luck|Mandrake|Gillyweed|Dragon egg|Hippogriff|Phoenix|Basilisk|Werewolf|Patronus|Lumos|Accio|Expelliarmus|Wingardium Leviosa|Triwizard Tournament|Goblet of Fire|Deathly Hallows|Horcrux|Pensieve|Mirror of Erised|Wizard chess|Extendable ears|Galleon|Vanishing Cabinet`
  },
  galaxy: {
    name: 'Star Wars', hint: 'Describe the ships, planets, gadgets and battles of the galaxy.',
    cards: `Lightsaber|The Force|Jedi|Sith|Dark side|Light side|Jedi mind trick|Jedi Temple|Padawan|Kyber crystal|Force lightning|Double lightsaber|Blaster|Jetpack|Droid|Hologram|Death Star|Millennium Falcon|X-wing|TIE fighter|Star Destroyer|Speeder bike|Landspeeder|Podracing|Sandcrawler|Escape pod|Walker|Hyperdrive|Hyperspace|Laser cannon|Shield generator|Tractor beam|Asteroid field|Space battle|Twin suns|Tatooine|Hoth|Endor|Naboo|Coruscant|Dagobah|Batuu|Mustafar|Cloud City|Mos Eisley|Cantina band|Blue milk|Rebel Alliance|Galactic Empire|Resistance|First Order|Bounty hunter|Clone army|Stormtrooper helmet|Imperial march|Carbonite|Trash compactor|Thermal detonator|The Clone Wars|The Phantom Menace|A New Hope|The Empire Strikes Back|Return of the Jedi|The Force Awakens|The Last Jedi|Rogue One|Galaxy’s Edge|Smugglers Run|Rise of the Resistance|Star Tours|Droid Depot`
  },
  movie: {
    name: 'Movie Night', hint: 'Describe a movie from the parks. Leave out the words in its title!',
    cards: `Frozen|Frozen II|Ratatouille|Moana|Finding Nemo|Finding Dory|Guardians of the Galaxy|Coco|Encanto|Tangled|Beauty and the Beast|Cinderella|Sleeping Beauty|Aladdin|The Lion King|The Little Mermaid|Peter Pan|The Princess and the Frog|Pirates of the Caribbean|Haunted Mansion|TRON|The Jungle Book|Toy Story|Toy Story 2|Toy Story 3|Monsters, Inc.|Monsters University|Inside Out|Inside Out 2|Cars|Up|The Incredibles|WALL-E|Brave|Lilo & Stitch|Zootopia|The Muppets|Raiders of the Lost Ark|Star Wars|The Empire Strikes Back|Return of the Jedi|Rogue One|Jurassic Park|Jurassic World|The Lost World|Jaws|Back to the Future|E.T.|The Mummy|The Fast and the Furious|Transformers|Men in Black|Ghostbusters|Despicable Me|Minions|The Secret Life of Pets|Sing|Shrek|Shrek 2|Madagascar|Trolls|Kung Fu Panda|How to Train Your Dragon|The Super Mario Bros. Movie|The Grinch|The Cat in the Hat|The Lorax|Fantastic Beasts|Chamber of Secrets|Prisoner of Azkaban|Goblet of Fire|Order of the Phoenix|Half-Blood Prince|Deathly Hallows`
  },

  mix: {
    name: 'Mario Mix', hint: 'Describe items, worlds and moves without saying the answer.',
    cards: `Super Mushroom|Fire Flower|Ice Flower|1-Up Mushroom|Super Star|Gold Coin|Green Shell|Red Shell|Blue Shell|Banana Peel|Question Block|Brick Block|Warp Pipe|Flagpole|Lava|Double Jump|Ground Pound|Wall Jump|Long Jump|Triple Jump|Fireball|Invisible Block|Secret Exit|Rainbow Road|Mushroom Kingdom|Peach’s Castle|Bowser’s Castle|Ghost House|Airship|Underwater Level|Desert World|Snow World|Cloud Platform|Moving Platform|Coin Block|Power Moon|Power Star|Star Coin|Red Coins|Checkpoint Flag|Extra Life|Game Over|Boss Battle|Castle|Drawbridge|Spikes|Cannon|Trampoline|Treasure Chest|Magic Paintbrush|Tanooki Suit|Super Leaf|Cape Feather|Cat Suit|Penguin Suit|Propeller Mushroom|Mega Mushroom|Mini Mushroom|Golden Mushroom|Wonder Flower|Elephant Fruit|Bubble Flower|Drill Mushroom|Boomerang Flower|POW Block|P Switch|Dash Panel|Go-Kart|Finish Line|Item Box|Lightning Bolt|Speed Boost|Super Bell|Metal Cap|Wing Cap|Secret Tunnel|Waterfall|Quicksand|Conveyor Belt|Haunted Mansion|Yoshi’s Island|Dinosaur Egg|Plumber|Overalls|Mustache|Princess|Goomba Stomp|Spin Jump|Coin Rush|Floating Island|Warp Zone|Koopa Shell|Shell Jump|Sewer|Volcano|Race Track|Magic Wand|Invincibility|Fire Bar|Ice Block|Time Limit|Castle Door|Falling Platform|Bonus Room|Star World|Rolling Boulder|Green Pipe|Hammer Suit|Triple Bananas|Save Point|Mushroom House|Toad Town|Delfino Plaza|New Donk City`
  },
  race: {
    name: 'Kart Race', hint: 'Give clues about racing, items and Mario Kart tracks.',
    cards: `Rainbow Road|Banana Peel|Green Shell|Red Shell|Blue Shell|Triple Mushrooms|Golden Mushroom|Speed Boost|Drifting|Jump Ramp|Glider|Go-Kart|Motorcycle|Finish Line|First Place|Last Place|Final Lap|Photo Finish|Item Box|Star Power|Lightning Bolt|Coin|Grand Prix|Time Trial|Battle Mode|Balloon Battle|Mushroom Cup|Flower Cup|Star Cup|Special Cup|Shell Cup|Banana Cup|Double Dash|Rocket Start|Mini-Turbo|Shortcut|Off-Road|Pit Stop|Flat Tire|Steering Wheel|Bumper|Skid Marks|Trophy|Checkered Flag|Starting Line|Countdown|Reverse|Spin Out|Crash|Overtake|Traffic Cone|Oil Slick|Tunnel|Raceway|Hairpin Turn|Underwater Racing|Anti-Gravity|Hang Glider|Slipstream|Triple Red Shells|Triple Bananas|Super Horn|Boomerang|Fire Flower|Feather|Coin Box|Double Item Box|Ghost Racer|Shy Guy Falls|Moo Moo Meadows|Coconut Mall|Toad’s Turnpike|Bowser’s Castle|Peach Beach|Yoshi Circuit|Mario Circuit|Donut Plains|Cheese Land|Choco Mountain|Baby Park|Wario Stadium|Daisy Cruiser|Koopa Cape|Maple Treeway|Royal Raceway|Toad Harbor|Dolphin Shoals|Sweet Sweet Canyon|Cloudtop Cruise|Sunshine Airport|Excitebike Arena|Music Park|Mario Kart Stadium|Water Park|Winning Streak|Victory Lap|Podium|Speedometer|Engine|Rearview Mirror|Gas Pedal|Wheelie|Trick Jump|Brakes`
  },
  act: {
    name: 'Mario Charades', mime:true, hint: 'No talking! Mime the action for the guesser.',
    cards: `Throw a fireball|Slip on a banana|Drive a kart|Climb a flagpole|Grab a coin|Dodge a shell|Jump over lava|Slide down a pipe|Hit a block|Grow giant|Shrink tiny|Fly with a cape|Stomp a bug|Put on overalls|Twirl a mustache|Wave a flag|Win a race|Lose a race|Drift around a turn|Throw a boomerang|Swim underwater|Freeze solid|Jump like a frog|Waddle like a penguin|Climb like a cat|Swing a hammer|Open a treasure chest|Sneak past a ghost|Ride a dinosaur|Throw a banana|Blow a bubble|Skate on ice|Jump on a trampoline|Dig a tunnel|Float with a balloon|Put on a crown|Ride a motorcycle|Fall asleep|Slide down a hill|Catch a star|Walk on hot sand|Fire a cannon|Fly a plane|Lift a heavy rock|Balance on a rope|Run in slow motion|Turn invisible|Flap your wings|Eat a mushroom|Dodge lightning|Blow a whistle|Throw a snowball|Play tennis|Kick a soccer ball|Paddle a boat|Fix a pipe|Open a castle gate|Spin in circles|Climb a ladder|Hide in a shell|Play the drums|Bounce a ball|Swing a golf club|Read a map|Put on a helmet|Build a snowman|Climb a tree|Swat a fly|Take a victory bow|Hatch from an egg|Chase a butterfly|Walk like a robot|Crawl like a turtle|Catch a fish|Race a friend|Do a double jump|Drive backwards|Tiptoe past a monster|Tip over a tower|Float like a ghost|Toss a pizza|Drink a potion|Shovel snow|Swing on a vine|Peel a banana|Ride a roller coaster|Pop a balloon|Blow a kiss|Wiggle like a worm|Plant a flower|Lasso a star|Steer a ship|Unlock a door|Hop on one foot|Trip over a rock|Hold up a trophy`
  }
};
for (const deck of Object.values(decks)) {
  if (deck.cards) deck.cards = deck.cards.split('|');
}
// Keep a single copy of shared clues in the combined deck.
const origins = new Map();
for (const id of parks) {
  for (const card of decks[id].cards) {
    if (!origins.has(card)) origins.set(card,id);
  }
}
decks.parks.cards = [...origins.keys()];

function shuffle(items) {
  const bag = [...items];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[j], bag[i]] = [bag[i], bag[j]];
  }
  return bag;
}

// Each pass takes one clue from each park, in a different order each time.
function parkMix(cards) {
  const bags = parks.map(id => shuffle(cards.filter(card => origins.get(card) === id)));
  const mixed = [];
  while (bags.some(bag => bag.length)) {
    for (const bag of shuffle(bags)) if (bag.length) mixed.push(bag.pop());
  }
  return mixed.reverse();
}

const powers = {
  star: {name:'Star', effect:'2 points', points:2},
  life: {name:'1-UP', effect:'+6 seconds', seconds:6},
  ice: {name:'Ice', effect:'Freeze 5s', seconds:5}
};

class Round {
  constructor(deck, seconds, previous = []) {
    const cards = decks[deck].cards;
    this.deck = deck;
    const deal = deck === 'parks' ? parkMix : shuffle;
    const recent = new Set(previous);
    this.bag = [...deal(cards.filter(c => recent.has(c))),
                ...deal(cards.filter(c => !recent.has(c)))];
    this.time = seconds * 1000;
    this.answers = [];
    this.score = 0;
    this.freeze = 0;
    this.bonuses = [];
    this.draw();
  }
  draw() {
    // A drawn card may still be behind the countdown or previous answer.
    this.revealed = false;
    this.word = this.bag.pop();
    this.source = this.deck === 'parks' ? origins.get(this.word) : this.deck;
    this.power = '';
    // The second card is special, then every third card. Each set has all three.
    if (this.answers.length % 3 === 1) {
      if (!this.bonuses.length) this.bonuses = shuffle(Object.keys(powers));
      this.power = this.bonuses.pop();
    }
  }
  get recap() {
    if (!this.revealed || !this.word) return this.answers;
    return [...this.answers, {word:this.word, source:this.source, unanswered:true}];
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
    const entry = {word:this.word, source:this.source, power:this.power, correct, points};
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
if (typeof module !== 'undefined') module.exports = {groups, parks, decks, powers, Round, Tilt};
