// One puzzle a day, the same for everybody, counted from January 1, 2027 on the player's own calendar.
// free: limit for the free pour, in millions. limit: limit for the secret rule. inn / out: one movie already let in, one already turned away.
// Rules are judged from the facts in movies.js. `maybe` marks movies the usher won't judge, because people would argue.
const DAY_ONE = [2027, 0, 1];
const WORD_NUMBERS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fifteen|sixteen|twenty|forty|fifty|hundred|thousand|million)\b/i;
const who = (star, limit, inn, out, free) => ({ free, limit, inn, out, clue: 'who’s in it', say: `${star} is in it`, test: m => m.cast.includes(star), maybe: m => m.small.includes(star) });
const when = (from, limit, inn, out, free) => ({ free, limit, inn, out, clue: 'when it came out', say: `It came out in the ${from}s`, test: m => m.year >= from && m.year < from + 10 });
const kind = (flag, say, limit, inn, out, free, clue = 'the kind of movie') => ({ free, limit, inn, out, clue, say, test: m => m.flags.includes(flag), maybe: m => m.flags.includes(flag + '?') });
const maker = (name, limit, inn, out, free) => ({ free, limit, inn, out, clue: 'who made it', say: `${name} directed it`, test: m => m.by.includes(name) });
const title = (say, test, limit, inn, out, free, maybe) => ({ free, limit, inn, out, clue: 'the title', say, test, maybe });

const DAILY = [
  kind('a', 'It’s animated', 3000, 'Shrek', 'Jumanji', 2000),
  who('Tom Hanks', 2000, 'Cast Away', 'Gladiator', 5000),
  title('The title is one word', m => !/[ -]/.test(m.title), 2500, 'Jaws', 'Star Wars', 1000, m => /^[^ ]+-[^ ]+$/.test(m.title)),
  when(1990, 3000, 'Home Alone', 'Back to the Future', 7500),
  kind('s', 'It’s a sequel', 4000, 'Home Alone 2: Lost in New York', 'Home Alone', 500, 'its place in a series'),
  who('Leonardo DiCaprio', 2500, 'Catch Me If You Can', 'Cast Away', 3000),
  kind('h', 'It’s a superhero movie', 5000, 'Spider-Man', 'Transformers', 7000),
  title('The title starts with “The”', m => /^The /.test(m.title), 3000, 'The Matrix', 'Inception', 1500),
  who('Will Smith', 2500, 'Men in Black', 'The Matrix', 4000),
  when(1980, 2000, 'Ghostbusters', 'Jurassic Park', 2500),
  kind('p', 'Pixar made it', 4000, 'Monsters, Inc.', 'Shrek', 800, 'who made it'),
  who('Julia Roberts', 1200, 'Pretty Woman', 'Sleepless in Seattle', 6000),
  title('The title has a number in it', m => /\d/.test(m.title) || WORD_NUMBERS.test(m.title), 4000, 'Toy Story 2', 'Toy Story', 3500, m => !/\d/.test(m.title) && !WORD_NUMBERS.test(m.title) && (/(Part|Episode) [IVX]+| (II|III|IV|V|VI|VII)\b/.test(m.title) || /\b(first|second|third|fourth|fifth|sixth|half|dozen|double|once)\b/i.test(m.title))),
  maker('Steven Spielberg', 2500, 'Jaws', 'Star Wars', 1200),
  kind('o', 'It won Best Picture', 3000, 'Gladiator', 'Saving Private Ryan', 8000, 'prizes'),
  who('Harrison Ford', 2500, 'Raiders of the Lost Ark', 'Top Gun', 2200),
  when(2000, 5000, 'Finding Nemo', 'Toy Story', 900),
  who('Jim Carrey', 1200, 'The Mask', 'Home Alone', 4500),
  kind('m', 'It’s a musical', 3000, 'Grease', 'Forrest Gump', 1800),
  who('Tom Cruise', 3000, 'Top Gun', 'Die Hard', 3000),
  title('The title is exactly two words', m => m.title.split(' ').length === 2, 4000, 'Pulp Fiction', 'Jaws', 650, m => /-/.test(m.title)),
  who('Sandra Bullock', 1500, 'Speed', 'Twister', 5500),
  kind('d', 'Disney made it', 4000, 'Mary Poppins', 'Shrek', 2750, 'who made it'),
  who('Robin Williams', 2000, 'Mrs. Doubtfire', 'Home Alone', 1000),
  when(2010, 6000, 'Inception', 'Avatar', 9000),
  who('Brad Pitt', 1800, 'Ocean\'s Eleven', 'Gladiator', 3300),
  kind('x', 'It’s a horror movie', 2000, 'The Conjuring', 'Gone Girl', 1600),
  who('Meryl Streep', 1500, 'The Devil Wears Prada', 'Pretty Woman', 2400),
];
const PRACTICE = [
  kind('a', 'It’s animated', 2000, 'Ice Age', 'Jurassic Park', 1500),
  who('Samuel L. Jackson', 4000, 'Pulp Fiction', 'Die Hard', 3000),
  when(1990, 2000, 'The Mask', 'Ghostbusters', 2500),
];
if (typeof module !== 'undefined') module.exports = { DAILY, PRACTICE };
