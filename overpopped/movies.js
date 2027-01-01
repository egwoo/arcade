// Movies the usher knows, best known first. Built from Wikipedia and Wikidata on January 1, 2027.
//   title | year | worldwide box office in millions of US dollars, re-releases included | facts | billed stars we make rules about | the same stars in small or unbilled parts | director | nicknames
// Facts: a animated, s sequel, h superhero, p Pixar, o won Best Picture, d Disney, m musical, x horror. A question mark means people would argue.
const MOVIES = `
Madagascar|2005|557|a||||
Titanic|1997|2264|o|Leonardo DiCaprio|||
Forrest Gump|1994|678|o|Tom Hanks|||
The Fox and the Hound|1981|64|a d||||
The Godfather|1972|270|o||||
The Lion King|1994|979|a d m||||
Avatar|2009|2924|a?||||
Snow White and the Seven Dwarfs|1937|418|a d m||||
Toy Story|1995|401|a p d|Tom Hanks|||
The Little Mermaid|1989|235|a d m||||
The Matrix|1999|473|||||
Bambi|1942|267|a d||||
Shrek|2001|494|a||||
Spirited Away|2001|396|a||||
Frozen|2013|1280|a d m||||
Gladiator|2000|466|o||||
The Shawshank Redemption|1994|73|||||
Pulp Fiction|1994|214||Samuel L. Jackson|||
The Dark Knight|2008|1009|s h||||
Casablanca|1942|5|o||||
Cinderella|1950|182|a d m||||
Aladdin|1992|504|a d m|Robin Williams|||
Back to the Future|1985|396|||||
The Silence of the Lambs|1991|273|o x||||
Lady and the Tramp|1955|187|a d m||||
Schindler's List|1993|322|o|||Steven Spielberg|
Fight Club|1999|102|m?|Brad Pitt|||
The Terminator|1984|78|||||
Oliver & Company|1988|121|a d m||||
Beauty and the Beast|1991|451|a d m||||
Pinocchio|1940|164|a d m||||
Jurassic Park|1993|1058|x?|Samuel L. Jackson||Steven Spielberg|
Harry Potter and the Sorcerer's Stone|2001|1029|||||Harry Potter and the Philosopher's Stone,Philosopher's Stone,Sorcerer's Stone,Harry Potter
V for Vendetta|2005|135|h?||||
Interstellar|2014|782|||||
Gone with the Wind|1939|390|o||||
The Rescuers|1977|169|a d||||
Star Wars|1977|775|d?|Harrison Ford|||A New Hope,Star Wars A New Hope
The Lord of the Rings: The Fellowship of the Ring|2001|898|||||Lord of the Rings,LOTR,The Lord of the Rings,The Fellowship of the Ring
WALL-E|2008|532|a p d||||
Inception|2010|863||Leonardo DiCaprio|||
Zootopia|2016|1026|a d||||
The Good, the Bad and the Ugly|1966|39|||||
The Avengers|2012|1520|s? h d?|Samuel L. Jackson|||
Charlotte's Web|1973|2|a m||||
One Hundred and One Dalmatians|1961|303|a d||||
The Jungle Book|1967|378|a d m||||
Encanto|2021|261|a d m||||
Harry Potter and the Chamber of Secrets|2002|883|s||||Chamber of Secrets
The Lord of the Rings: The Return of the King|2003|1138|s o||||The Return of the King
Tangled|2010|592|a d m||||
Terminator 2: Judgment Day|1991|520|s||||T2,Terminator 2,Judgment Day
Braveheart|1995|209|o||||
Finding Nemo|2003|940|a p d||||
Sleeping Beauty|1959|52|a d m||||
Star Wars: Episode I – The Phantom Menace|1999|1047|s? d?||Samuel L. Jackson||Star Wars,Episode I – The Phantom Menace
Pirates of the Caribbean: The Curse of the Black Pearl|2003|654|d||||Pirates of the Caribbean,Pirates of the Caribbean,The Curse of the Black Pearl
2001: A Space Odyssey|1968|148|||||2001,A Space Odyssey
Harry Potter and the Prisoner of Azkaban|2004|811|s||||Prisoner of Azkaban
Harry Potter and the Goblet of Fire|2005|900|s||||Goblet of Fire
Ratatouille|2007|624|a p d||||
Slumdog Millionaire|2008|378|o||||
Moana|2016|687|a d m||||
Avengers: Endgame|2019|2943|s h d?||Samuel L. Jackson||Endgame,Avengers,Endgame
Toy Story 2|1999|511|a s p d m?|Tom Hanks|||
Harry Potter and the Order of the Phoenix|2007|943|s||||Order of the Phoenix
Harry Potter and the Half-Blood Prince|2009|941|s||||Half-Blood Prince
Mulan|1998|304|a d m||||
Monsters, Inc.|2001|580|a p d||||
The Lord of the Rings: The Two Towers|2002|945|s||||The Two Towers
Robin Hood|1973|33|a d m||||
Saving Private Ryan|1998|482||Tom Hanks||Steven Spielberg|
A Beautiful Mind|2001|317|o||||
Kung Fu Panda|2008|632|a||||
The Godfather Part II|1974|93|s o||||
Dead Poets Society|1989|236|d?|Robin Williams|||
Star Wars: Episode III – Revenge of the Sith|2005|906|s d?|Samuel L. Jackson|||Episode III – Revenge of the Sith
Pirates of the Caribbean: At World's End|2007|963|s d||||At World's End
Toy Story 3|2010|1067|a s p d|Tom Hanks|||
Inside Out|2015|859|a p d||||
Avengers: Infinity War|2018|2052|s h d?||Samuel L. Jackson||Infinity War,Infinity War
Apocalypse Now|1979|150|||Harrison Ford||
Blade Runner|1982|42||Harrison Ford|||
Hercules|1997|253|a h? d m||||
The Incredibles|2004|632|a h p d|Samuel L. Jackson|||
Batman Begins|2005|376|s? h||||
Brokeback Mountain|2005|179|||||
Up|2009|735|a p d||||
Alien|1979|149|x||||
The Empire Strikes Back|1980|550|s d?|Harrison Ford|||Star Wars Empire Strikes Back,Empire
Spider-Man|2002|811|h||||
Pirates of the Caribbean: Dead Man's Chest|2006|1066|s d||||Dead Man's Chest
Iron Man|2008|586|s? h d?||Samuel L. Jackson||
Big Hero 6|2014|672|a h d||||
Fantasia|1940|80|a d m?||||
Return of the Jedi|1983|482|s d?|Harrison Ford|||Star Wars Return of the Jedi
300|2006|469|||||
Harry Potter and the Deathly Hallows – Part 1|2010|961|s||||Deathly Hallows – Part 1
Parasite|2019|258|o||||
The Aristocats|1970|191|a d m||||
Home Alone|1990|477|||||
Star Wars: Episode II – Attack of the Clones|2002|654|s d?|Samuel L. Jackson|||Episode II – Attack of the Clones
Ice Age|2002|383|a||||
Cars|2006|485|a p d||||
The Princess and the Frog|2009|271|a d m||||
Avengers: Age of Ultron|2015|1405|s h d?|Samuel L. Jackson|||Age of Ultron
Oppenheimer|2023|983|o||||
The Great Dictator|1940|5|||||
Some Like It Hot|1959|25|m?||||
The Departed|2006|292|o|Leonardo DiCaprio|||
Harry Potter and the Deathly Hallows – Part 2|2011|1380|s||||Deathly Hallows – Part 2
Raiders of the Lost Ark|1981|390|d?|Harrison Ford||Steven Spielberg|Indiana Jones,Indiana Jones and the Raiders of the Lost Ark
Life Is Beautiful|1997|230|||||
American Beauty|1999|356|o||||
Inglourious Basterds|2009|322||Brad Pitt|Samuel L. Jackson||
Rock Dog|2016|24|a m?||||
Taxi Driver|1976|29|||||
The Hunchback of Notre Dame|1996|325|a d m||||
The Green Mile|1999|287||Tom Hanks|||
No Country for Old Men|2007|172|o||||
The King's Speech|2010|414|o||||
Captain America: The First Avenger|2011|371|s? h d?||Samuel L. Jackson||Captain America,The First Avenger
Skyfall|2012|1109|s||||
Ben-Hur|1959|147|o||||
Psycho|1960|50|x||||
Lawrence of Arabia|1962|70|o||||
One Flew Over the Cuckoo's Nest|1975|163|o||||
Die Hard|1988|141|||||
Tarzan|1999|448|a d m?||||
Amélie|2001|174|||||
The Pianist|2002|120|||||
The Prestige|2006|109|d?||||
Thor|2011|449|s? h d?||Samuel L. Jackson||
Brave|2012|539|a p d||||
12 Years a Slave|2013|188|o|Brad Pitt|||
Peter Pan|1953|87|a d||||
The Great Mouse Detective|1986|50|a d||||
Anastasia|1997|140|a m||||
Brother Bear|2003|250|a d m?||||
Black Panther|2018|1350|s? h d?||||
Joker|2019|1100|h?||||
Dr. No|1962|60|||||
The Godfather Part III|1990|137|s||||
Pocahontas|1995|346|a d m||||
Catch Me If You Can|2002|352||Tom Hanks,Leonardo DiCaprio||Steven Spielberg|
Gravity|2013|723||Sandra Bullock|||
Toy Story 4|2019|1074|a s p d|Tom Hanks|||
The Shining|1980|57|x||||
Rain Man|1988|392|o|Tom Cruise|||
The Rescuers Down Under|1990|47|a s d||||
Troy|2004|497||Brad Pitt|||
The Simpsons Movie|2007|536|a||Tom Hanks||
Wreck-It Ralph|2012|496|a d||||
The Hobbit: An Unexpected Journey|2012|1017|s||||The Hobbit,An Unexpected Journey
The Wolf of Wall Street|2013|407|m?|Leonardo DiCaprio|||
Star Wars: The Force Awakens|2015|2071|s d?|Harrison Ford|||The Force Awakens
La La Land|2016|541|m||||
Spider-Man: Homecoming|2017|881|s? h d?||||Spider-Man,Homecoming
Frozen 2|2019|1453|a s d m||||
Princess Mononoke|1997|231|a||||
Madagascar: Escape 2 Africa|2008|604|a s||||Madagascar,Escape 2 Africa
Twilight|2008|412|||||
Black Swan|2010|332|m? x||||
The Social Network|2010|225|||||
Alice in Wonderland|2010|1025|d||||
Iron Man 2|2010|624|s h d?|Samuel L. Jackson|||
Pirates of the Caribbean: On Stranger Tides|2011|1046|s d x?||||On Stranger Tides
Django Unchained|2012|450||Leonardo DiCaprio,Samuel L. Jackson|||
Birdman|2014|103|o m?||||
Coco|2017|830|a p d m?||||
Amadeus|1984|90|o||||
Goodfellas|1990|47|||Samuel L. Jackson||
Léon: The Professional|1994|45|||||Léon,The Professional
Seven|1995|327||Brad Pitt|||Se7en
The Truman Show|1998|264||Jim Carrey|||
Atlantis: The Lost Empire|2001|186|a d||||Atlantis,The Lost Empire
Lilo & Stitch|2002|273|a d||||
Million Dollar Baby|2004|217|o||||
2012|2009|791|||||
Despicable Me|2010|544|a h?||||
The Artist|2011|133|o m?||||
The Hunger Games|2012|695|||||
Life of Pi|2012|609|||||
The Revenant|2015|534||Leonardo DiCaprio|||
Doctor Strange|2016|678|s? h d?||||
The Bridge on the River Kwai|1957|31|o||||
Dr. Strangelove|1964|10|||||
A Clockwork Orange|1971|114|||||
Jaws|1975|495|x|||Steven Spielberg|
Rocky|1976|225|o||||
Scarface|1983|66|||||
My Neighbor Totoro|1988|41|a||||
Back to the Future Part II|1989|333|s||||
The English Patient|1996|232|o||||
A Bug's Life|1998|363|a p d||||
Shakespeare in Love|1998|289|o m?||||
Memento|2000|43|||||
The Emperor's New Groove|2000|170|a d||||
Shrek 2|2004|934|a s||||
Robots|2005|262|a|Robin Williams|||
Bolt|2008|310|a d||||
Ice Age: Dawn of the Dinosaurs|2009|887|a s||||Ice Age,Dawn of the Dinosaurs
Guardians of the Galaxy|2014|773|s? h d?||||
The Martian|2015|654|m?||||
Your Name|2016|408|a||||
Deadpool|2016|783|s? h||||
Avatar: The Way of Water|2022|2334|a? s d?||||Avatar,The Way of Water
The Sword in the Stone|1963|22|a d m||||
Dances With Wolves|1990|424|o||||
Independence Day|1996|817||Will Smith|||
The Mummy|1999|422|s? x?||||
Casino Royale|2006|606|s?||||
Shutter Island|2010|295||Leonardo DiCaprio|||
Rio|2011|484|a m||||
The Dark Knight Rises|2012|1085|s h||||
Iron Man 3|2013|1215|s h d?||||
The Hobbit: The Desolation of Smaug|2013|959|s||||The Desolation of Smaug
Captain America: The Winter Soldier|2014|714|s h d?|Samuel L. Jackson|||The Winter Soldier
Spectre|2015|881|s||||
Captain America: Civil War|2016|1155|s h d?||||Civil War
Wonder Woman|2017|824|s? h||||
Thor: Ragnarok|2017|855|s h d?||||Thor,Ragnarok
The Shape of Water|2017|195|o||||
Green Book|2018|322|o m?||||
Dune|2021|423|||||
Barbie|2023|1448|||||
The Three Caballeros|1944|3|a? d m||||
The Sound of Music|1965|288|o m||||
The Odyssey|2026|1813|||||
It's a Wonderful Life|1946|3|||||
Roman Holiday|1953|12|||||
Indiana Jones and the Temple of Doom|1984|333|s? d?|Harrison Ford||Steven Spielberg|Temple of Doom,Indiana Jones
Reservoir Dogs|1992|22|||||
Good Will Hunting|1997|226||Robin Williams|||
Howl's Moving Castle|2004|236|a||||
Spider-Man 2|2004|797|s h||||
Ice Age: The Meltdown|2006|667|a s||||The Meltdown
The Da Vinci Code|2006|801||Tom Hanks|||
Minions|2015|1159|a s?|Sandra Bullock|||
Spider-Man: Far From Home|2019|1133|s h d?|Samuel L. Jackson|||Far From Home
Spider-Man: No Way Home|2021|1921|s h d?||||No Way Home
Gandhi|1982|128|o||||
E.T. the Extra-Terrestrial|1982|797||||Steven Spielberg|ET,Extra Terrestrial
Aliens|1986|157|s||||
Cast Away|2000|430||Tom Hanks|||
Lost in Translation|2003|119|m?||||
Love Actually|2003|253|||||
The Hurt Locker|2008|50|o||||
Quantum of Solace|2008|590|s||||
Man of Steel|2013|670|s? h||||
Ant-Man|2015|519|s? h d?||||
Once Upon a Time in Hollywood|2019|410|m?|Leonardo DiCaprio,Brad Pitt|||
All About Eve|1950|8|o||||
Platoon|1986|138|o||||
Indiana Jones and the Last Crusade|1989|474|s d?|Harrison Ford||Steven Spielberg|Last Crusade
GoldenEye|1995|356|s||||
The Sixth Sense|1999|673|||||
The Fast and the Furious|2001|214|||||Fast and Furious
City of God|2002|31|||||
Gangs of New York|2002|194|d?|Leonardo DiCaprio|||
Transformers|2007|710|||||
Spider-Man 3|2007|896|s h||||
The Croods|2013|587|a||||
Thor: The Dark World|2013|645|s h d?||||The Dark World
Finding Dory|2016|1029|a s p d||||
Spider-Man: Into the Spider-Verse|2018|395|a h||||Into the Spider-Verse
The Usual Suspects|1995|67|||||
The Wizard of Oz|1939|26|m||||
Spartacus|1960|60|||||
Home Alone 2: Lost in New York|1992|359|s||||Home Alone 2,Lost in New York
Chicken Run|2000|228|a||||
Saw|2004|104|x||||
Eternal Sunshine of the Spotless Mind|2004|73||Jim Carrey|||
Kingdom of Heaven|2005|219|||||
Apocalypto|2006|121|d?||||
Borat|2006|263|s? m?||||
Sherlock Holmes|2009|524|m?||||
The Amazing Spider-Man|2012|759|s? h||||
The Hobbit: The Battle of the Five Armies|2014|963|s||||The Battle of the Five Armies
Guardians of the Galaxy Vol. 2|2017|869|s h d?||||
Vertigo|1958|7|||||
Goldfinger|1964|125|s||||
A Fistful of Dollars|1964|20|||||
For a Few Dollars More|1965|26|s||||
Annie Hall|1977|44|o m?||||
Predator|1987|98|x?||||
The Last Emperor|1987|44|o||||
Back to the Future Part III|1990|245|s||||
The Nightmare Before Christmas|1993|111|a d m x?||||
The Mask|1994|352|h?|Jim Carrey|||
Crouching Tiger, Hidden Dragon|2000|214|||||
The Matrix Reloaded|2003|742|s||||
Terminator 3: Rise of the Machines|2003|433|s||||Terminator 3,Rise of the Machines
The Day After Tomorrow|2004|553|||||
Charlie and the Chocolate Factory|2005|476|m||||
Argo|2012|232|o||||
Despicable Me 2|2013|971|a s||||
The Amazing Spider-Man 2|2014|717|s h||||
The Imitation Game|2014|234|||||
Suicide Squad|2016|749|h|Will Smith|||
Arrival|2016|214|||||
Fantastic Beasts and Where to Find Them|2016|814|s?||||
Fun and Fancy Free|1947|3|a? d m||||
Batman|1989|412|h||||
Unforgiven|1992|159|o||||
12 Monkeys|1995|169||Brad Pitt|||
Men in Black|1997|589|h?|Will Smith|||
The Lost World: Jurassic Park|1997|619|s x?|||Steven Spielberg|The Lost World,Jurassic Park
The Prince of Egypt|1998|218|a m|Sandra Bullock|||
The Last Samurai|2003|457||Tom Cruise|||
The Matrix Revolutions|2003|427|s||||
The Terminal|2004|219||Tom Hanks||Steven Spielberg|
The Aviator|2004|214||Leonardo DiCaprio|||
Indiana Jones and the Kingdom of the Crystal Skull|2008|787|s d?|Harrison Ford||Steven Spielberg|Kingdom of the Crystal Skull
3 Idiots|2009|60|||||
Prometheus|2012|403|s? x||||
Monsters University|2013|744|a s? p d||||
Maleficent|2014|760|d||||
The Theory of Everything|2014|124|||||
Batman v Superman: Dawn of Justice|2016|874|s h||||Batman v Superman,Dawn of Justice
Zootopia 2|2025|1870|a s d||||
From Russia with Love|1963|79|s||||
Mary Poppins|1964|103|a? d m||||
The Deer Hunter|1978|49|o|Meryl Streep|||
Apollo 13|1995|355||Tom Hanks|||
The Fifth Element|1997|264|||||
Antz|1998|172|a||||
X-Men|2000|296|h||||
Donnie Darko|2001|9|||||
Treasure Planet|2002|110|a d||||
Chicago|2002|307|o m||||
Chicken Little|2005|314|a d||||
Mr. & Mrs. Smith|2005|487||Brad Pitt|||
Blood Diamond|2006|172||Leonardo DiCaprio|||
Meet the Robinsons|2007|170|a d||||
The Curious Case of Benjamin Button|2008|336||Brad Pitt|||
The Incredible Hulk|2008|265|s? h d?||||
How to Train Your Dragon|2010|495|a||||
Midnight in Paris|2011|152|||||
Spotlight|2015|99|o||||
Pirates of the Caribbean: Dead Men Tell No Tales|2017|796|s d||||Dead Men Tell No Tales
Call Me by Your Name|2017|43|||||
Dunkirk|2017|550|||||
Aquaman|2018|1152|h||||
Ant-Man and the Wasp|2018|623|s h d?||||
Venom|2018|856|h||||
Bohemian Rhapsody|2018|911|m?||||
Captain Marvel|2019|1131|s? h d?|Samuel L. Jackson|||
Turning Red|2022|22|a p d m?||||
The Batman|2022|772|s? h||||
American History X|1998|24|||||
On the Waterfront|1954|10|o||||
Rear Window|1954|38|||||
Once Upon a Time in the West|1968|5|||||
The Exorcist|1973|441|x||||
Kramer vs. Kramer|1979|173|o|Meryl Streep|||
First Blood|1982|125|||||
Once Upon a Time in America|1984|6|||||
The Black Cauldron|1985|21|a d||||
Out of Africa|1985|228|o|Meryl Streep|||
Full Metal Jacket|1987|120|||||
Jumanji|1995|263||Robin Williams|||
Eyes Wide Shut|1999|162||Tom Cruise|||
Downfall|2004|92|||||
Crash|2004|98|o|Sandra Bullock|||
Sin City|2005|159|||||
The Fast and the Furious: Tokyo Drift|2006|159|s||||The Fast and the Furious,Tokyo Drift
The Bourne Ultimatum|2007|444|s||||
Sherlock Holmes: A Game of Shadows|2011|544|s||||Sherlock Holmes,A Game of Shadows
Jurassic World|2015|1671|s||||
The Jungle Book|2016|968|a? d||||
Aladdin|2019|1051|d m|Will Smith|||
Rebecca|1940|6|o||||
Trainspotting|1996|72|||||
Hugo|2011|186|||||
Sunset Boulevard|1950|5|||||
La Dolce Vita|1960|20|||||
Breakfast at Tiffany's|1961|14|||||
My Fair Lady|1964|73|o m||||
Chinatown|1974|46|||||
Top Gun|1986|361||Tom Cruise|||
Groundhog Day|1993|105|||||
Fargo|1996|61|||||
The Big Lebowski|1998|48|||||
The World Is Not Enough|1999|361|s||||
Requiem for a Dream|2000|7|||||
Mulholland Drive|2001|20|||||
Die Another Day|2002|432|s||||
The Bourne Identity|2002|214|||||
Oldboy|2003|18|||||
I Am Legend|2007|585|x?|Will Smith|||
Fantastic Mr. Fox|2009|47|a|Meryl Streep|||
The Twilight Saga: New Moon|2009|712|s||||New Moon,Twilight New Moon,The Twilight Saga,New Moon
Angels & Demons|2009|486|s|Tom Hanks|||
The Intouchables|2011|427|||||
Transformers: Dark of the Moon|2011|1124|s||||Transformers,Dark of the Moon
Cars 2|2011|560|a s p d||||
Fast Five|2011|630|s||||Fast and Furious 5,Fast 5
Lucy|2014|469|||||
Whiplash|2014|50|m?||||
The Grand Budapest Hotel|2014|176|m?||||
Mad Max: Fury Road|2015|380|s||||Mad Max,Fury Road
Star Wars: The Last Jedi|2017|1334|s d?||||The Last Jedi
Despicable Me 3|2017|1035|a s||||
Make Mine Music|1946|3|a d m||||
The Magnificent Seven|1960|10|||||
Scent of a Woman|1992|134|||||
Munich|2005|131||||Steven Spielberg|
No Time to Die|2021|774|s||||
Doctor Zhivago|1965|112|||||
You Only Live Twice|1967|112|s||||
Halloween|1978|70|x?||||
Monty Python's Life of Brian|1979|21|||||
Chariots of Fire|1981|59|o||||
Tootsie|1982|241|m?||||
Who Framed Roger Rabbit|1988|352|a? d?||||
Pretty Woman|1990|463|d? m?|Julia Roberts|||
Basic Instinct|1992|353|||||
Space Jam|1996|250|a? m?||||
Tomorrow Never Dies|1997|340|s||||
10 Things I Hate About You|1999|54|d?||||
Moulin Rouge!|2001|179|m||||
Jurassic Park III|2001|369|s x?||||
X2|2003|408|s h||||
Shrek the Third|2007|808|a s||||
Live Free or Die Hard|2007|388|s||||
Star Trek|2009|385|s?||||
Fast & Furious|2009|360|s||||
Her|2013|48|m?||||
X-Men: Days of Future Past|2014|748|s h||||X-Men,Days of Future Past
Furious 7|2015|1515|s||||Fast and Furious 7,Fast 7
Blade Runner 2049|2017|287|s|Harrison Ford|||
Logan|2017|619|s h||||
It|2017|720|x?||||
The Lion King|2019|1662|a? d m||||
1917|2019|446|||||
Doctor Strange in the Multiverse of Madness|2022|956|s h d?||||
From Here to Eternity|1953|30|o||||
Scream|1996|173|x||||
Babel|2006|135||Brad Pitt|||
Spider-Man: Across the Spider-Verse|2023|691|a s h||||Across the Spider-Verse
City Lights|1931|4|||||
North by Northwest|1959|10|||||
The Birds|1963|11|x||||
Thunderball|1965|141|s||||
Diamonds Are Forever|1971|116|s||||
Barry Lyndon|1975|20|||||
Raging Bull|1980|23|||||
Dune|1984|31|m?||||
Ghostbusters|1984|370|h? x?||||
Speed|1994|350||Sandra Bullock|||
Heat|1995|187|||||
As Good as It Gets|1997|314|m?||||
Ocean's Eleven|2001|451||Julia Roberts,Brad Pitt|||Ocean's 11
2 Fast 2 Furious|2003|236|s||||
The Passion of the Christ|2004|622|||||
The Bourne Supremacy|2004|292|s||||
X-Men: The Last Stand|2006|460|s h||||The Last Stand
There Will Be Blood|2007|76|||||
Into the Wild|2007|57|||||
Terminator Salvation|2009|371|s||||
Shrek Forever After|2010|756|a s||||
Ice Age: Continental Drift|2012|877|a s||||Continental Drift
The Great Gatsby|2013|354||Leonardo DiCaprio|||
Gone Girl|2014|371|||||
The Good Dinosaur|2015|342|a p d||||
Hacksaw Ridge|2016|181|||||
Moonlight|2016|67|o||||
The Fate of the Furious|2017|1236|s||||Fast and Furious 8,Fast 8
Beauty and the Beast|2017|1266|d m||||
Sonic the Hedgehog|2020|320|a?|Jim Carrey|||
Raya and the Last Dragon|2021|130|a d||||
Black Widow|2021|380|s? h d?||||
Everything Everywhere All at Once|2022|143|o m?||||
Minions: The Rise of Gru|2022|940|a s||||Minions,The Rise of Gru
An American in Paris|1951|7|o m||||
Live and Let Die|1973|162|s||||
Blue Velvet|1986|9|||||
Ghost|1990|506|x?||||
Batman Returns|1992|267|s h||||
American Psycho|2000|34|x?||||
A.I. Artificial Intelligence|2001|236|||Robin Williams,Meryl Streep|Steven Spielberg|
Alexander|2004|167|||||
I, Robot|2004|353||Will Smith|||
Corpse Bride|2005|118|a m x?||||
King Kong|2005|557|x?||||
The Chronicles of Narnia: The Lion, the Witch and the Wardrobe|2005|745|d||||The Chronicles of Narnia,The Lion the Witch and the Wardrobe
The Pursuit of Happyness|2006|307||Will Smith|||
The Devil Wears Prada|2006|327|m?|Meryl Streep|||
District 9|2009|211|||||
Transformers: Revenge of the Fallen|2009|836|s||||Revenge of the Fallen
The Expendables|2010|274|||||
Robin Hood|2010|322|||||
The Help|2011|222|d?||||
The Adventures of Tintin|2011|374|a|||Steven Spielberg|
Silver Linings Playbook|2012|236|m?||||
Madagascar 3: Europe's Most Wanted|2012|747|a s||||Madagascar 3,Europe's Most Wanted
Star Trek Into Darkness|2013|467|s||||
American Hustle|2013|251|m?||||
The Hateful Eight|2015|161||Samuel L. Jackson|||
Incredibles 2|2018|1243|a s h p d|Samuel L. Jackson|||
Tenet|2020|377|||||
Midnight Cowboy|1969|45|o||||
Hotel Rwanda|2004|34|||||
Mean Girls|2004|130|||||
The Reader|2008|109|||||
The Apartment|1960|25|o m?||||
Patton|1970|62|o||||
Monty Python and the Holy Grail|1975|6|||||
Octopussy|1983|188|s||||
RoboCop|1987|53|h?||||
The Living Daylights|1987|191|s||||
Edward Scissorhands|1990|86|||||
Contact|1997|171|||||
Armageddon|1998|554|d?||||
Fantasia 2000|1999|91|a s d m?||||
American Pie|1999|236|||||
Snatch|2000|84||Brad Pitt|||
The Mummy Returns|2001|444|s||||
The Notebook|2004|118|||||
Van Helsing|2004|300|x?||||
Pride & Prejudice|2005|132|||||
Bambi II|2006|35|a s||||
War of the Worlds|2005|604||Tom Cruise||Steven Spielberg|
Fantastic Four|2005|334|h||||
Pan's Labyrinth|2006|84|x?||||
Open Season|2006|201|a||||
Coraline|2009|188|a x?||||
127 Hours|2010|61|||||
Lincoln|2012|275|d?|||Steven Spielberg|
Hotel Transylvania|2012|358|a x?||||
World War Z|2013|540|x?|Brad Pitt|||
Noah|2014|359|||||
Bridge of Spies|2015|166|d?|Tom Hanks||Steven Spielberg|
Rogue One|2016|1059|s d?||||
Soul|2020|122|a p d m?||||
Eternals|2021|402|s? h d?||||
Dune: Part Two|2024|731|s||||Dune 2,Dune,Part Two
Spider-Man: Brand New Day|2026|2541|s h d?||||Brand New Day
The Graduate|1967|105|m?||||
Johnny English|2003|160|||||
Singin' in the Rain|1952|7|m||||
On Her Majesty's Secret Service|1969|82|s||||
Dirty Harry|1971|36|||||
The French Connection|1971|75|o||||
The Elephant Man|1980|26|||||
Castle in the Sky|1986|16|a||||
Grave of the Fireflies|1988|5|a||||
Philadelphia|1993|207||Tom Hanks|||
Mrs. Doubtfire|1993|441|m?|Robin Williams|||
Die Hard with a Vengeance|1995|366|s|Samuel L. Jackson|||
The Thin Red Line|1998|98|||||
Notting Hill|1999|364||Julia Roberts|||
Pearl Harbor|2001|449|d?||||
Jimmy Neutron: Boy Genius|2001|103|a||||Jimmy Neutron,Boy Genius
Resident Evil|2002|103|x?||||
Minority Report|2002|358||Tom Cruise||Steven Spielberg|
Mystic River|2003|157|||||
Kill Bill: Volume 1|2003|181|||||Kill Bill,Volume 1
Children of Men|2006|70|||||
Happy Feet|2006|384|a m?|Robin Williams|||
Night at the Museum|2006|574||Robin Williams|||
Over the Hedge|2006|340|a||||
Sweeney Todd: The Demon Barber of Fleet Street|2007|153|m x||||Sweeney Todd,The Demon Barber of Fleet Street
Gran Torino|2008|270|||||
Mamma Mia!|2008|708|m|Meryl Streep|||
X-Men Origins: Wolverine|2009|373|s? h||||X-Men Origins,Wolverine
Rise of the Planet of the Apes|2011|482|s?||||
Rango|2011|246|a||||
The Smurfs|2011|564|a?||||
The Lorax|2012|351|a m||||
Captain Phillips|2013|221||Tom Hanks|||
American Sniper|2014|548|||||
Kingsman: The Secret Service|2014|414||Samuel L. Jackson|||Kingsman,The Secret Service
Terminator Genisys|2015|441|s||||
X-Men: Apocalypse|2016|544|s h||||Apocalypse
Sing|2016|654|a m||||
Three Billboards Outside Ebbing, Missouri|2017|163|||||
Deadpool 2|2018|786|s h||Brad Pitt||
Thor: Love and Thunder|2022|761|s h d?||||Love and Thunder
The Super Mario Bros. Movie|2023|1361|a||||
The 400 Blows|1959|31|||||
West Side Story|1961|44|o m||||
Last Tango in Paris|1972|96|||||
All About My Mother|1999|68|||||
The Hours|2002|109||Meryl Streep|||
Avengers: Doomsday|2026|1682|s h d?||||Doomsday
In the Heat of the Night|1967|24|o||||
The Man with the Golden Gun|1974|98|s||||
The Thing|1982|21|x||||
Nausicaä of the Valley of the Wind|1984|14|a||||
A View to a Kill|1985|152|s||||
The Name of the Rose|1986|77|||||
Cinema Paradiso|1988|36|||||
Bram Stoker's Dracula|1992|216|x||||
Stargate|1994|197|||||
Interview with the Vampire|1994|224|x|Tom Cruise,Brad Pitt|||
Casino|1995|116|||||
Batman Forever|1995|337|s h|Jim Carrey|||
Mission: Impossible|1996|458|s|Tom Cruise|||Mission,Impossible
Mission: Impossible 2|2000|546|s|Tom Cruise|||Impossible 2
Scary Movie|2000|278|x?||||
Vanilla Sky|2001|203||Tom Cruise|||
Bruce Almighty|2003|485||Jim Carrey|||
Mission: Impossible III|2006|398|s|Tom Cruise|||Impossible III
Ponyo|2008|202|a d||||
The Mummy: Tomb of the Dragon Emperor|2008|406|s||||The Mummy,Tomb of the Dragon Emperor
Watchmen|2009|187|h||||
True Grit|2010|252|||||
The Twilight Saga: Eclipse|2010|699|s||||Eclipse
Winnie the Pooh|2011|50|a d m||||
Kung Fu Panda 2|2011|666|a s||||
X-Men: First Class|2011|353|s? h||||First Class
Puss in Boots|2011|555|a s?||||
The Conjuring|2013|320|x||||
Fast & Furious 6|2013|789|s||||Fast 6
Fury|2014|212||Brad Pitt|||
Dawn of the Planet of the Apes|2014|711|s||||
The Secret Life of Pets|2016|886|a||||
The Angry Birds Movie|2016|352|a||||
Justice League|2017|661|h||||
The Boss Baby|2017|528|a||||
Get Out|2017|260|x||||
Fantastic Beasts: The Crimes of Grindelwald|2018|655|s||||Fantastic Beasts,The Crimes of Grindelwald
Star Wars: The Rise of Skywalker|2019|1077|s d?||||The Rise of Skywalker
Tom and Jerry|2021|136|a? s?||||
Sonic the Hedgehog 2|2022|405|a? s|Jim Carrey|||
Black Panther: Wakanda Forever|2022|859|s h d?||||Black Panther 2,Black Panther,Wakanda Forever
Guardians of the Galaxy Vol. 3|2023|846|s h d?||||
High Noon|1952|12|||||
Ace Ventura: Pet Detective|1994|107||Jim Carrey|||Ace Ventura,Pet Detective
The Butterfly Effect|2004|97|||||
Atonement|2007|131|||||
Dallas Buyers Club|2013|55|||||
Avatar: Fire and Ash|2025|1490|a? s d?||||Fire and Ash
KPop Demon Hunters|2025|25|a m?||||
To Kill a Mockingbird|1962|13|||||
Dog Day Afternoon|1975|53|||||
The Spy Who Loved Me|1977|185|s||||
Moonraker|1979|210|s||||
Rambo: First Blood Part II|1985|300|s||||Rambo,First Blood Part II
The Untouchables|1987|187|||||
Kiki's Delivery Service|1989|42|a||||
Licence to Kill|1989|156|s||||
Driving Miss Daisy|1989|146|o m?||||
Die Hard 2|1990|240|s||||
Total Recall|1990|261|||||
L.A. Confidential|1997|126|||||
The Devil's Advocate|1997|153|x||||
Final Destination|2000|113|x||||
Dinosaur|2000|350|a d||||
Erin Brockovich|2000|256||Julia Roberts|||
Collateral|2004|220||Tom Cruise|||
Wallace & Gromit: The Curse of the Were-Rabbit|2005|193|a x?||||Wallace & Gromit,The Curse of the Were-Rabbit
Saw II|2005|153|s x||||
Bee Movie|2007|294|a||||
American Gangster|2007|270|||||
In Bruges|2008|34|m?||||
Public Enemies|2009|214|||||
The Wolverine|2013|415|s h||||
John Wick|2014|86|||||
Transformers: Age of Extinction|2014|1105|s||||Age of Extinction
Cinderella|2015|544|d||||
Fifty Shades of Grey|2015|570|||||
Jumanji: Welcome to the Jungle|2017|963|s||||Jumanji,Welcome to the Jungle
Solo: A Star Wars Story|2018|393|s d?||||Solo,A Star Wars Story
Mission: Impossible – Fallout|2018|791|s|Tom Cruise|||Impossible – Fallout
Ralph Breaks the Internet|2018|529|a s d||||
Jojo Rabbit|2019|94|||||
Lightyear|2022|226|a s? h? p d||||
Bonnie and Clyde|1967|70|||||
The Wild Bunch|1969|11|||||
The Sting|1973|257|o||||
The Crow|1994|94|h? x?||||
Enemy at the Gates|2001|97|||||
3:10 to Yuma|2007|71|||||
Despicable Me 4|2024|987|a s h?||||
A Streetcar Named Desire|1951|8|||||
Night of the Living Dead|1968|30|x||||
Superman|1978|300|h||||
Cape Fear|1991|182|||||
Star Trek: First Contact|1996|146|s||||Star Trek,First Contact
Jerry Maguire|1996|274|m?|Tom Cruise|||
The Iron Giant|1999|32|a||||
Sleepy Hollow|1999|207|x||||
The Patriot|2000|215|||||
Black Hawk Down|2001|173|||||
Men in Black II|2002|445|s h?|Will Smith|||
8 Mile|2002|243|m?||||
The Italian Job|2003|176|||||
Kill Bill: Volume 2|2004|153|s||Samuel L. Jackson||Volume 2
Resident Evil: Apocalypse|2004|129|s x?||||Resident Evil,Apocalypse
The SpongeBob SquarePants Movie|2004|141|a||||
Lord of War|2005|73|||||
Juno|2007|232|||||
Alvin and the Chipmunks|2007|365|a? m?||||
Valkyrie|2008|202||Tom Cruise|||
Taken|2008|227|||||
Horton Hears a Who!|2008|299|a|Jim Carrey|||
Zombieland|2009|102|x?||||
The Proposal|2009|317|d?|Sandra Bullock|||
The Hangover|2009|469|m?||||
Moneyball|2011|110||Brad Pitt|||
The Twilight Saga: Breaking Dawn – Part 1|2011|732|s||||Breaking Dawn – Part 1
Mission: Impossible – Ghost Protocol|2011|695|s|Tom Cruise|||Impossible – Ghost Protocol
The Hunger Games: Catching Fire|2013|870|s||||The Hunger Games,Catching Fire
Edge of Tomorrow|2014|381||Tom Cruise|||
The Danish Girl|2015|68|||||
Passengers|2016|303|||||
John Wick: Chapter 2|2017|174|s||||John Wick,Chapter 2
A Star Is Born|2018|440|m?||||
Jurassic World: Fallen Kingdom|2018|1312|s||||Jurassic World,Fallen Kingdom
The Irishman|2019|8|||||
Spies in Disguise|2019|172|a|Will Smith|||
Onward|2020|142|a p d||||
The Suicide Squad|2021|169|s h||||
The Bad Guys|2022|251|a||||
Jurassic World Dominion|2022|1004|s||||
Deadpool & Wolverine|2024|1338|s h d?||||
One Battle After Another|2025|213|o m?|Leonardo DiCaprio|||
Empire of the Sun|1987|67||||Steven Spielberg|
Rambo III|1988|189|s||||
The Bridges of Madison County|1995|182||Meryl Streep|||
The Beach|2000|144||Leonardo DiCaprio|||
Room|2015|36|||||
Lolita|1962|9|||||
A Man for All Seasons|1966|28|o||||
Planet of the Apes|1968|33|||||
Butch Cassidy and the Sundance Kid|1969|102|||||
Love Story|1970|173|||||
Close Encounters of the Third Kind|1977|307||||Steven Spielberg|
Brazil|1985|10|||||
The Breakfast Club|1985|52|||||
The Mission|1986|18|||||
Beetlejuice|1988|85|x?||||
When Harry Met Sally...|1989|193|||||
Alien 3|1992|170|s x||||
The Piano|1993|140|||||
Four Weddings and a Funeral|1994|246|m?||||
Gattaca|1997|12|||||
Jackie Brown|1997|75||Samuel L. Jackson|||
Lock, Stock and Two Smoking Barrels|1998|28|||||
Girl, Interrupted|1999|48|||||
Being John Malkovich|1999|23|||Brad Pitt||
In the Mood for Love|2000|17|||||
Planet of the Apes|2001|362|s?||||
Dogville|2003|17|||||
Big Fish|2003|123|||||
Home on the Range|2004|145|a d m?||||
Finding Neverland|2004|117|||||
Letters from Iwo Jima|2006|69|||||
Superman Returns|2006|391|s h||||
Changeling|2008|113|||||
Cloudy with a Chance of Meatballs|2009|243|a||||
Kick-Ass|2010|96|h||||
Clash of the Titans|2010|493|||||
The Expendables 2|2012|315|s||||
Boyhood|2014|57|||||
Divergent|2014|289|||||
Godzilla|2014|529|s? x?||||
Mission: Impossible – Rogue Nation|2015|711|s|Tom Cruise|||Impossible – Rogue Nation
Alice Through the Looking Glass|2016|300|s d||||
Roma|2018|5|||||
Hobbs & Shaw|2019|760|s?||||
Nomadland|2020|40|o||||
F9|2021|726|||||Fast and Furious 9,Fast 9
Shang-Chi and the Legend of the Ten Rings|2021|432|s? h d?||||
Superman|2025|619|s? h||||
Mrs. Miniver|1942|9|o||||
The Lost Weekend|1945|11|o||||
The Best Years of Our Lives|1946|24|o||||
The African Queen|1951|11|||||
Sabrina|1954|4|||||
Rosemary's Baby|1968|33|x||||
Easy Rider|1969|60|||||
Manhattan|1979|40||Meryl Streep|||
Terms of Endearment|1983|165|o||||
Hannah and Her Sisters|1986|40|m?||||
Thelma & Louise|1991|45|||Brad Pitt||
Little Miss Sunshine|2006|101|||||
Surf's Up|2007|153|a||||
The Descendants|2011|177|||||
Alita: Battle Angel|2019|405|d?||||Alita,Battle Angel
Don't Look Up|2021|1||Leonardo DiCaprio,Meryl Streep|||
Gladiator II|2024|462|s||||
Anora|2024|59|o||||
A Minecraft Movie|2025|961|a?||||
Obsession|2025|523|x||||
Around the World in 80 Days|1956|42|o m?||||
Charade|1963|13|||||
All the President's Men|1976|71|||||
Star Trek: The Motion Picture|1979|139|s||||The Motion Picture
The Blues Brothers|1980|115|m?||||
Das Boot|1981|85|||||
Conan the Barbarian|1982|74|||||
Tron|1982|50|a? d||||
Never Say Never Again|1983|160|||||
Ran|1985|19|||||
Commando|1985|58|||||
Wall Street|1987|44|||||
Good Morning, Vietnam|1987|124|d? m?|Robin Williams|||
Death Becomes Her|1992|149|x?|Meryl Streep|||
Sleepless in Seattle|1993|228||Tom Hanks|||
Dumb and Dumber|1994|247||Jim Carrey|||Dumb & Dumber
Before Sunrise|1995|22|||||
Batman & Robin|1997|238|s h||||
Meet Joe Black|1998|143||Brad Pitt|||
Rush Hour|1998|245|||||
O Brother, Where Art Thou?|2000|72|d? m?||||
How the Grinch Stole Christmas|2000|351||Jim Carrey|||
Training Day|2001|105|||||
Blade II|2002|155|s h x?||||
Looney Tunes: Back in Action|2003|68|a?||||Looney Tunes,Back in Action
The Village|2004|257|d?||||
Ghost Rider|2007|230|h? x?||||
Zodiac|2007|85|||||
Vicky Cristina Barcelona|2008|96|m?||||
The Chronicles of Narnia: Prince Caspian|2008|420|s d||||Prince Caspian
The Karate Kid|2010|359|s||||
Red|2010|199|||||
War Horse|2011|178|d?|||Steven Spielberg|
The Tree of Life|2011|61||Brad Pitt|||
Contagion|2011|136|||||
Amour|2012|37|||||
Les Misérables|2012|443|m||||
Ted|2012|549|a?||||
The Wind Rises|2013|137|a d?||||
Now You See Me|2013|352|||||
The Maze Runner|2014|348|||||
How to Train Your Dragon 2|2014|622|a s||||
Penguins of Madagascar|2014|374|a s?||||
Sicario|2015|85|||||
Train to Busan|2016|98|x?||||
Kung Fu Panda 3|2016|521|a s||||
Cars 3|2017|384|a s p d||||
Kong: Skull Island|2017|571|s?|Samuel L. Jackson|||Kong,Skull Island
The Grinch|2018|553|a s?||||
Shazam!|2019|368|h||||
How to Train Your Dragon: The Hidden World|2019|540|a s||||How to Train Your Dragon,The Hidden World
Venom: Let There Be Carnage|2021|507|s h||||Venom,Let There Be Carnage
Luca|2021|51|a p d||||
Ant-Man and the Wasp: Quantumania|2023|476|s h d?||||Ant-Man and the Wasp,Quantumania
Inside Out 2|2024|1699|a s p d||||
The Ten Commandments|1956|123|||||
For Your Eyes Only|1981|195|s||||
Desperado|1995|58|s||||
The Pebble and the Penguin|1995|4|a m||||
Charlotte's Web|2006|149||Julia Roberts|||
Stardust|2007|137|||||
The Iron Lady|2011|116||Meryl Streep|||
The Interview|2014|12|||||
The Matrix Resurrections|2021|160|s||||
Indiana Jones and the Dial of Destiny|2023|384|s d|Harrison Ford|||Dial of Destiny
Toy Story 5|2026|1150|a s p d|Tom Hanks|||
Eraserhead|1977|7|x||||
The Gods Must Be Crazy|1980|200|||||
Fanny and Alexander|1982|7|||||
Star Trek II: The Wrath of Khan|1982|97|s||||Star Trek II,The Wrath of Khan
Highlander|1986|13|||||
Lethal Weapon|1987|120|||||
JFK|1991|205|||||
True Lies|1994|379|m?||||
Babe|1995|254|m?||||
Home Alone 3|1997|79|s||||
Liar Liar|1997|303||Jim Carrey|||
The Talented Mr. Ripley|1999|129|||||
Hannibal|2001|352|s x||||
28 Days Later|2002|83|x||||
The Ring|2002|249|x||||
The Jungle Book 2|2003|136|a s m?||||
Hulk|2003|245|h||||
Hellboy|2004|100|h x?||||
50 First Dates|2004|198|||||
Ocean's Twelve|2004|363|s|Julia Roberts,Brad Pitt|||
Constantine|2005|231|h? x?||||
Enchanted|2007|340|a? d m||||
Tropic Thunder|2008|196|||Tom Cruise||
Up in the Air|2009|167|||||
The Blind Side|2009|309||Sandra Bullock|||
Megamind|2010|322|a h?|Brad Pitt|||
Alvin and the Chipmunks: Chipwrecked|2011|349|a? s m?||||Alvin and the Chipmunks,Chipwrecked
Men in Black 3|2012|654|s h?|Will Smith|||
The Dictator|2012|190|||||
Oblivion|2013|288||Tom Cruise|||
PK|2014|73|m?||||
The Lego Movie|2014|471|a||||
Annabelle|2014|258|s? x||||
Fantastic Four|2015|168|s? h||||
The Big Short|2015|133||Brad Pitt|||
Ice Age: Collision Course|2016|409|a s||||Collision Course
Inferno|2016|220|s|Tom Hanks|||
Darkest Hour|2017|151|||||
Dark Phoenix|2019|252|s h||||
Terminator: Dark Fate|2019|261|s||||Terminator,Dark Fate
Wonder Woman 1984|2020|170|s h||||
Going My Way|1944|6|o m?||||
All the King's Men|1949|4|o||||
A Nightmare on Elm Street|1984|57|x||||
What's Eating Gilbert Grape|1993|10||Leonardo DiCaprio|||
Wag the Dog|1997|64|||||
Magnolia|1999|48||Tom Cruise|||
Chocolat|2000|153|||||
21 Grams|2003|60|||||
Closer|2004|116||Julia Roberts|||
The Fighter|2010|129|||||
Blue Is the Warmest Colour|2013|20|||||
Cruella|2021|234|s? d||||
Puss in Boots: The Last Wish|2022|484|a s||||Puss in Boots,The Last Wish
Mission: Impossible – Dead Reckoning Part One|2023|571|s|Tom Cruise|||Impossible – Dead Reckoning Part One
Killers of the Flower Moon|2023|159||Leonardo DiCaprio|||
Wish|2023|255|a d m||||
Frankenstein|1931|12|x||||
Cat on a Hot Tin Roof|1958|11|||||
The Longest Day|1962|50|||||
Cabaret|1972|43|m||||
Carrie|1976|34|x||||
Midnight Express|1978|35|||||
Escape from Alcatraz|1979|43|||||
The Evil Dead|1981|29|x||||
Rocky IV|1985|300|s||||
Mississippi Burning|1988|35|||||
Misery|1990|61|x||||
Natural Born Killers|1994|110|||||
Sense and Sensibility|1995|135|||||
Seven Years in Tibet|1997|132||Brad Pitt|||
Blade|1998|131|h? x?||||
Dancer in the Dark|2000|46|m?||||
Lara Croft: Tomb Raider|2001|275|||||Lara Croft,Tomb Raider
Insomnia|2002|114||Robin Williams|||
King Arthur|2004|204|d?||||
Perfume: The Story of a Murderer|2006|135|||||Perfume,The Story of a Murderer
The Last King of Scotland|2006|48|||||
Flushed Away|2006|178|a||||
Fantastic Four: Rise of the Silver Surfer|2007|302|s h||||Fantastic Four,Rise of the Silver Surfer
The Golden Compass|2007|372|||||
Yes Man|2008|223||Jim Carrey|||
Monsters vs. Aliens|2009|382|a||||
Prince of Persia: The Sands of Time|2010|336|d||||Prince of Persia,The Sands of Time
Tron: Legacy|2010|410|s d m?||||Tron
Drive|2011|81|||||
The Girl with the Dragon Tattoo|2011|233|||||
The Twilight Saga: Breaking Dawn – Part 2|2012|868|s||||Breaking Dawn – Part 2
The Hunger Games: Mockingjay – Part 1|2014|767|s||||Mockingjay – Part 1
The Fault in Our Stars|2014|307|||||
Jupiter Ascending|2015|184|||||
Captain Underpants: The First Epic Movie|2017|125|a h?||||Captain Underpants,The First Epic Movie
Alien: Covenant|2017|242|s x?||||Alien,Covenant
Lady Bird|2017|79|m?||||
Transformers: The Last Knight|2017|605|s||||The Last Knight
Ready Player One|2018|608||||Steven Spielberg|
The Secret Life of Pets 2|2019|431|a s|Harrison Ford|||
Knives Out|2019|313|||||
John Wick: Chapter 4|2023|447|s||||Chapter 4
The Greatest Show on Earth|1952|36|o||||
Rocky II|1979|200|s||||
The Last of the Mohicans|1992|143|||||
The Swan Princess|1994|10|a m||||
Billy Elliot|2000|109|m?||||
The Transporter|2002|44|||||
Cold Mountain|2003|173|||||
Mona Lisa Smile|2003|141||Julia Roberts|||
Resident Evil: Extinction|2007|148|s x?||||Extinction
La Vie en Rose|2007|87|m?||||
Beowulf|2007|196|a x?||||
Rambo|2008|113|s||||
Hop|2011|188|a?||||
Cloud Atlas|2012|130||Tom Hanks|||
Sing 2|2021|408|a s m||||
The Substance|2024|80|m? x||||
Captain America: Brave New World|2025|415|s h d?|Harrison Ford|||Brave New World
The Super Mario Galaxy Movie|2026|1013|a s||||
The Quiet Man|1952|4|||||
The Conversation|1974|5|||Harrison Ford||
The Blue Lagoon|1980|59|||||
Ordinary People|1980|90|o||||
The Color Purple|1985|98||||Steven Spielberg|
Star Trek IV: The Voyage Home|1986|133|s||||Star Trek IV,The Voyage Home
Dirty Dancing|1987|214|m?||||
The Hunt for Red October|1990|200|||||
The Fugitive|1993|369||Harrison Ford|||
Alien Resurrection|1997|161|s x||||
Starship Troopers|1997|121|d?||||
Scream 2|1997|172|s x||||
Con Air|1997|224|d?||||
Face/Off|1997|246|d?||||
Fear and Loathing in Las Vegas|1998|14|||||
You've Got Mail|1998|251||Tom Hanks|||
Godzilla|1998|379|s? x?||||
The Mask of Zorro|1998|250|||||
The 13th Warrior|1999|62|d?||||
Almost Famous|2000|47|m?||||
Meet the Parents|2000|330|||||
Rush Hour 2|2001|348|s||||
A Walk to Remember|2002|48|||||
Spirit: Stallion of the Cimarron|2002|123|a||||Spirit,Stallion of the Cimarron
Sinbad: Legend of the Seven Seas|2003|80|a|Brad Pitt|||Sinbad,Legend of the Seven Seas
A Cinderella Story|2004|70|||||
Fahrenheit 9/11|2004|222|||||
Memoirs of a Geisha|2005|162|||||
The Bucket List|2007|175|||||
Ocean's Thirteen|2007|312|s|Brad Pitt|||
Hancock|2008|629|h?|Will Smith|||
500 Days of Summer|2009|61|||||
Alvin and the Chipmunks: The Squeakquel|2009|444|a? s m?||||The Squeakquel
Night at the Museum: Battle of the Smithsonian|2009|413|s|Robin Williams|||Night at the Museum,Battle of the Smithsonian
The Book of Eli|2010|157|||||
In Time|2011|174|||||
The Perks of Being a Wallflower|2012|33|||||
John Carter|2012|284|d||||
The Smurfs 2|2013|348|a? s||||
Blue Jasmine|2013|99|||||
Oz the Great and Powerful|2013|493|s? d||||
Mr. Peabody & Sherman|2014|276|a||||
Exodus: Gods and Kings|2014|268|||||Exodus,Gods and Kings
Home|2015|386|a||||
The SpongeBob Movie: Sponge Out of Water|2015|325|a? s||||The SpongeBob Movie,Sponge Out of Water
Star Trek Beyond|2016|344|s||||
Split|2016|278|s h? x||||
The Conjuring 2|2016|323|s x||||
Baby Driver|2017|227|||||
The Greatest Showman|2017|472|m||||
Mortal Engines|2018|86|||||
Mary Poppins Returns|2018|362|a? s d m|Meryl Streep|||
It Chapter Two|2019|473|s x?||||
Little Women|2019|220||Meryl Streep|||
Top Gun: Maverick|2022|1503|s|Tom Cruise|||Top Gun 2,Top Gun,Maverick
Poor Things|2023|118|m?||||
The Flash|2023|271|h||||
Song of the South|1946|65|a? d m||||
Gentlemen Prefer Blondes|1953|5|m||||
Dial M for Murder|1954|6|||||
Rebel Without a Cause|1955|4|||||
Zorba the Greek|1964|24|||||
Topaz|1969|6|||||
Friday the 13th|1980|60|x||||
Stand by Me|1986|54|||||
The Age of Innocence|1993|68|||||
Legends of the Fall|1994|161||Brad Pitt|||
Once Upon a Time in Mexico|2003|99|||||
An Inconvenient Truth|2006|50|||||
Saw III|2006|165|s x||||
Déjà Vu|2006|181|d?||||
Bridge to Terabithia|2007|138|d||||
The Boy in the Striped Pyjamas|2008|44|||||
The Favourite|2018|96|m?||||
Fast X|2023|728|s||||
Conclave|2024|128|||||
Mission: Impossible – The Final Reckoning|2025|599|s|Tom Cruise|||Impossible – The Final Reckoning
The Fantastic Four: First Steps|2025|522|s? h d?||||The Fantastic Four,First Steps
The Great Escape|1963|12|||||
Enter the Dragon|1973|400|||||
Murder on the Orient Express|1974|38|||||
Network|1976|24|||||
Saturday Night Fever|1977|237|m?||||
Superman II|1980|216|s h||||
Rocky III|1982|270|s||||
Star Trek III: The Search for Spock|1984|87|s||||Star Trek III,The Search for Spock
The Last Temptation of Christ|1988|34|||||
A Fish Called Wanda|1988|189|||||
The Land Before Time|1988|84|a d?||||
The Abyss|1989|90|||||
The Addams Family|1991|192|x?||||
Robin Hood: Prince of Thieves|1991|390|||||Robin Hood,Prince of Thieves
A Few Good Men|1992|243||Tom Cruise|||
Waterworld|1995|264|||||
The Rock|1996|336|||||
Amistad|1997|58||||Steven Spielberg|
I Know What You Did Last Summer|1997|125|x||||
The Full Monty|1997|258|||||
The Parent Trap|1998|92|d m?||||
The Road to El Dorado|2000|76|a m||||
Traffic|2000|208|||||
Unbreakable|2000|248|h? d?|Samuel L. Jackson|||
The Others|2001|210|x?||||
The Cat Returns|2002|65|a s?||||
Asterix & Obelix: Mission Cleopatra|2002|131|s||||Asterix & Obelix,Mission Cleopatra
Red Dragon|2002|209|s? x||||
Shark Tale|2004|375|a|Will Smith|||
The Island|2005|163|||||
Hitch|2005|372||Will Smith|||
Volver|2006|87|||||
The Holiday|2006|207|||||
Eragon|2006|250|||||
Mr. Bean's Holiday|2007|232|s||||
Rush Hour 3|2007|258|s||||
Australia|2008|212|||||
High School Musical 3: Senior Year|2008|253|s d m||||High School Musical 3,Senior Year
Arrietty|2010|149|a||||
Scott Pilgrim vs. the World|2010|48|m?||||
Resident Evil: Afterlife|2010|300|s x?||||Afterlife
Valentine's Day|2010|216||Julia Roberts|||
The Tourist|2010|279|||||
Green Lantern|2011|237|h||||
The Cabin in the Woods|2011|70|x?||||
Looper|2012|176|||||
Snow White and the Huntsman|2012|397|||||
Rush|2013|98|||||
The Lone Ranger|2013|260|s? d||||
Nightcrawler|2014|50|||||
Rio 2|2014|499|a s m||||
300: Rise of an Empire|2014|338|s||||300,Rise of an Empire
Hidden Figures|2016|238|||||
The Lego Batman Movie|2017|312|a s? h||||
Phantom Thread|2017|53|||||
Bumblebee|2018|468|s?||||
The Meg|2018|529|x||||
John Wick: Chapter 3 – Parabellum|2019|328|s||||Chapter 3 – Parabellum
Ford v Ferrari|2019|226|||||
Jumanji: The Next Level|2019|801|s||||The Next Level
The Marvels|2023|206|s h d?|Samuel L. Jackson|||
Sonic the Hedgehog 3|2024|492|a? s|Jim Carrey|||
Tom Jones|1963|17|o m?||||
Deep Throat|1972|40|||||
American Graffiti|1973|150|d? m?||Harrison Ford||
Mean Streets|1973|3|||||
Demolition Man|1993|159||Sandra Bullock|||
Ed Wood|1994|14|d?||||
Elizabeth|1998|82|||||
Frida|2002|56|||||
Monster|2003|64|||||
Walk the Line|2005|187|m?||||
Shooter|2007|96|||||
Body of Lies|2008|119||Leonardo DiCaprio|||
Hachi: A Dog's Tale|2009|47|||||Hachi,A Dog's Tale
Ex Machina|2014|38|||||
Carol|2015|42|||||
Mulan|2020|70|d||||
Moana 2|2024|1059|a s d m||||
The Adventures of Robin Hood|1938|4|||||
Notorious|1946|24|||||
A Place in the Sun|1951|7|||||
Limelight|1952|8|||||
Gigi|1958|13|o m||||
Cleopatra|1963|58|||||
Cool Hand Luke|1967|16|||||
Young Frankenstein|1974|86|x?||||
Grease|1978|396|m||||
Airplane!|1980|171|||||
Beverly Hills Cop|1984|316|||||
Witness|1985|117||Harrison Ford|||
The Fly|1986|61|x||||
Wings of Desire|1987|3|||||
The Princess Bride|1987|31|||||
Ghostbusters II|1989|215|s x?||||
Born on the Fourth of July|1989|162||Tom Cruise|||
Hook|1991|301|s|Julia Roberts,Robin Williams||Steven Spielberg|
Indecent Proposal|1993|267|||||
The Quick and the Dead|1995|47||Leonardo DiCaprio|||
From Dusk till Dawn|1996|59|x?||||
Mars Attacks!|1996|101|||||
The Cider House Rules|1999|88|||||
The Blair Witch Project|1999|249|x||||
Battle Royale|2000|31|||||
What Women Want|2000|374|||||
A Knight's Tale|2001|118|||||
Road to Perdition|2002|183|h?|Tom Hanks|||
Signs|2002|408|d? x||||
My Big Fat Greek Wedding|2002|369|||||
Underworld|2003|96|x?||||
Master and Commander: The Far Side of the World|2003|212|||||Master and Commander,The Far Side of the World
Meet the Fockers|2004|523|s||||
The Polar Express|2004|329|a|Tom Hanks|||
The Lake House|2006|115||Sandra Bullock|||
The Wrestler|2008|47|||||
Knowing|2009|186|||||
A Separation|2011|24|||||
Scream 4|2011|97|s x||||
21 Jump Street|2012|202|||||
Pacific Rim|2013|411|||||
We're the Millers|2013|270|||||
Planes|2013|240|a s?||||
Paddington|2014|326|a?||||
Into the Woods|2014|213|d m|Meryl Streep|||
The Equalizer|2014|193|||||
San Andreas|2015|475|||||
Chappie|2015|105|||||
Brooklyn|2015|62|||||
Ted 2|2015|217|a? s||||
Hotel Transylvania 2|2015|475|a s||||
Silence|2016|24|||||
Sully|2016|241||Tom Hanks|||
Me Before You|2016|208|||||
The Post|2017|180||Tom Hanks,Meryl Streep||Steven Spielberg|
I, Tonya|2017|54|||||
War for the Planet of the Apes|2017|490|s||||
Annabelle: Creation|2017|307|s? x||||Annabelle,Creation
Murder on the Orient Express|2017|353|||||
The Angry Birds Movie 2|2019|153|a s||||
Abominable|2019|190|a||||
Godzilla: King of the Monsters|2019|387|s||||Godzilla,King of the Monsters
The Father|2020|36|||||
Birds of Prey|2020|206|s? h||||
CODA|2021|2|o m?||||
Space Jam: A New Legacy|2021|164|a? s m?||||Space Jam,A New Legacy
Elvis|2022|289|m?|Tom Hanks|||
Bullet Train|2022|239||Sandra Bullock,Brad Pitt|||
Wicked|2024|764|s? m||||Wicked Part One
Joker: Folie à Deux|2024|208|s h? m?||||Joker,Folie à Deux
The Pink Panther|1963|11|||||
The Lion in Winter|1968|22|||||
M*A*S*H|1970|82|m?||||
My Left Foot|1989|15|||||
The Karate Kid|1984|131|||||
Spaceballs|1987|40|||||
Anaconda|1997|137|x?||||
No Man's Land|2001|5|||||
About Schmidt|2002|107|||||
Silent Hill|2006|101|x||||
Evan Almighty|2007|174|s||||
Superbad|2007|171|||||
Death Proof|2007|31|x?||||
Burn After Reading|2008|164||Brad Pitt|||
Planet 51|2009|106|a||||
Johnny English Reborn|2011|160|s||||
Zero Dark Thirty|2012|133|||||
Baywatch|2017|178|s||||
Dumbo|2019|353|d||||
Elemental|2023|496|a p d||||
Venom: The Last Dance|2024|479|s h||||The Last Dance
Snow White|2025|206|d m||||
Thunderbolts*|2025|382|s? h d?||||
Jurassic World Rebirth|2025|872|||||
Sinners|2025|372|m? x?||||
Project Hail Mary|2026|689|||||
Gaslight|1944|5|||||
Spellbound|1945|6|||||
The Man Who Knew Too Much|1956|11|||||
The Battle of Algiers|1966|1|||||
Blowup|1966|20|||||
Casino Royale|1967|42|||||
The Texas Chain Saw Massacre|1974|31|x||||
Come and See|1985|21|||||
Crocodile Dundee|1986|328|m?||||
Star Trek VI: The Undiscovered Country|1991|97|s||||Star Trek VI,The Undiscovered Country
Bad Boys|1995|141||Will Smith|||
Lost Highway|1997|4|x||||
Air Force One|1997|315||Harrison Ford|||
Bean|1997|251|s||||
Deep Impact|1998|350|||||
There's Something About Mary|1998|370|||||
The Ninth Gate|1999|58|x?||||
Anna and the King|1999|114|||||
American Pie 2|2001|288|s||||
Equilibrium|2002|5|||||
Star Trek: Nemesis|2002|67|s||||Nemesis
Adaptation|2002|33||Meryl Streep|||
Blade: Trinity|2004|132|s h x?||||Blade,Trinity
Alien vs. Predator|2004|177|s x||||
Man on Fire|2004|130|||||
Lemony Snicket's A Series of Unfortunate Events|2004|212||Jim Carrey,Meryl Streep|||
Monster House|2006|142|a x?||||
Rocky Balboa|2006|156|s||||
28 Weeks Later|2007|72|s x?||||
Wanted|2008|342|||||
Sex and the City|2008|419|s||||
Invictus|2009|122|||||
G.I. Joe: The Rise of Cobra|2009|302|||||G.I. Joe,The Rise of Cobra
Insidious|2010|100|x||||
The Ghost Writer|2010|60|||||
The Chronicles of Narnia: The Voyage of the Dawn Treader|2010|416|s||||The Voyage of the Dawn Treader
Knight and Day|2010|262||Tom Cruise|||
Melancholia|2011|22|||||
Source Code|2011|147|||||
The Adjustment Bureau|2011|128|||||
The Hangover Part II|2011|587|s||||
Crazy, Stupid, Love|2011|145|||||
Bridesmaids|2011|290|||||
J. Edgar|2011|85||Leonardo DiCaprio|||
Moonrise Kingdom|2012|69|||||
The Bourne Legacy|2012|276|s||||
The Impossible|2012|198|||||
Snowpiercer|2013|87|||||
A Good Day to Die Hard|2013|305|s||||
Turbo|2013|283|a|Samuel L. Jackson|||
Elysium|2013|286|||||
Night at the Museum: Secret of the Tomb|2014|363|s|Robin Williams|||Secret of the Tomb
The Man from U.N.C.L.E.|2015|110|||||
Steve Jobs|2015|36|||||
Maze Runner: The Scorch Trials|2015|312|s||||Maze Runner,The Scorch Trials
The Hunger Games: Mockingjay – Part 2|2015|684|s||||Mockingjay – Part 2
Alvin and the Chipmunks: The Road Chip|2015|250|a? s m?||||The Road Chip
Manchester by the Sea|2016|79|||||
Warcraft|2016|439|||||
Ferdinand|2017|308|a||||
The Mummy|2017|410|s? x?|Tom Cruise|||
Kingsman: The Golden Circle|2017|411|s||Samuel L. Jackson||The Golden Circle
A Quiet Place|2018|341|x||||
Hotel Transylvania 3: Summer Vacation|2018|542|a s||||Hotel Transylvania 3,Summer Vacation
Godzilla vs. Kong|2021|470|||||
Black Adam|2022|393|s? h||||
Uncharted|2022|407|||||
Fantastic Beasts: The Secrets of Dumbledore|2022|407|s||||The Secrets of Dumbledore
The Boy and the Heron|2023|294|a||||
Michael|2026|1029|m?||||
Gentleman's Agreement|1947|8|o||||
Hamlet|1948|3|o||||
The Treasure of the Sierra Madre|1948|4|||||
Shane|1953|9|||||
Giant|1956|39|||||
Witness for the Prosecution|1957|9|||||
Who's Afraid of Virginia Woolf?|1966|34|||||
Guess Who's Coming to Dinner|1967|57|||||
Oliver!|1968|40|o m||||
The Purple Rose of Cairo|1985|11|||||
Rocky V|1990|120|s||||
Barton Fink|1991|6|||||
Tom and Jerry: The Movie|1992|4|a m||||Tom and Jerry,The Movie
True Romance|1993|13||Brad Pitt|Samuel L. Jackson||
Gordy|1994|4|||||
The Cable Guy|1996|103||Jim Carrey|||
Scream 3|2000|162|s x?||||
Legally Blonde|2001|142|||||
The Princess Diaries|2001|165|d||||
Daredevil|2003|180|h||||
Sideways|2004|110|m?||||
Shaun of the Dead|2004|39|x?||||
The Constant Gardener|2005|82|||||
The Brothers Grimm|2005|105|||||
The Queen|2006|124|||||
Saw IV|2007|139|s x||||
Precious|2009|63|||||
Mr. Nobody|2009|4|||||
Friends with Benefits|2011|150|||||
Anna Karenina|2012|69|||||
Smurfs: The Lost Village|2017|198|a s?|Julia Roberts|||Smurfs,The Lost Village
The Croods: A New Age|2020|216|a s||||The Croods,A New Age
Hotel Transylvania: Transformania|2022|18|a s||||Hotel Transylvania,Transformania
Napoleon|2023|222|||||
F1|2025|634||Brad Pitt|||
Judgment at Nuremberg|1961|16|||||
Closely Watched Trains|1966|2|||||
Kelly's Heroes|1970|10|||||
Papillon|1973|53|||||
The Towering Inferno|1974|203|||||
Mad Max|1979|100|||||
Gremlins|1984|213|x?||||
Akira|1988|49|a||||
Big|1988|152|m?|Tom Hanks|||
Coming to America|1988|319|||Samuel L. Jackson||
Star Trek V: The Final Frontier|1989|63|s||||Star Trek V,The Final Frontier
Predator 2|1990|57|s x||||
The Bodyguard|1992|411|m?||||
Last Action Hero|1993|137|||||
Mortal Kombat|1995|122|||||
Evita|1996|141|m||||
The Man in the Iron Mask|1998|183||Leonardo DiCaprio|||
Wild Wild West|1999|222||Will Smith|||
Charlie's Angels|2000|264|s||||
I Am Sam|2001|98|||||
The Scorpion King|2002|179|s?||||
School of Rock|2003|131|||||
Scary Movie 3|2003|221|s x?||||
The Motorcycle Diaries|2004|58|||||
Zathura: A Space Adventure|2005|65|s?||||Zathura,A Space Adventure
Paranormal Activity|2007|194|x||||
Hairspray|2007|204|m||||
Doubt|2008|52||Meryl Streep|||
Ip Man|2008|22|||||
Cloverfield|2008|172|x?||||
10,000 BC|2008|270|||||
My Name Is Khan|2010|285|||||
Final Destination 5|2011|158|s? x||||
Extremely Loud & Incredibly Close|2011|55||Tom Hanks,Sandra Bullock|||
Bad Teacher|2011|216|||||
Ghost Rider: Spirit of Vengeance|2011|149|s h x?||||Ghost Rider,Spirit of Vengeance
Rise of the Guardians|2012|307|a||||
Frankenweenie|2012|87|a d x?||||
Ida|2013|15|||||
Epic|2013|268|a||||
After Earth|2013|244||Will Smith|||
Leviathan|2014|3|||||
The Expendables 3|2014|215|s|Harrison Ford|||
The Age of Adaline|2015|69||Harrison Ford|||
The Peanuts Movie|2015|250|a||||
Tomorrowland|2015|209|d||||
Everest|2015|221|||||
The Great Wall|2016|335|||||
Jason Bourne|2016|416|s||||
The Legend of Tarzan|2016|357||Samuel L. Jackson|||
Ocean's 8|2018|298|s|Sandra Bullock|||
The Nun|2018|366|s? x||||
Weathering with You|2019|194|a||||
Ad Astra|2019|135||Brad Pitt|||
The New Mutants|2020|49|h d? x?||||
Morbius|2022|168|h x?||||
The Little Mermaid|2023|570|d m||||
Minions & Monsters|2026|531|a s||||
The Philadelphia Story|1940|3|||||
The Big Sleep|1946|5|||||
East of Eden|1955|5|||||
Three Days of the Condor|1975|42|||||
Miller's Crossing|1990|5|||||
Dead Man Walking|1995|83|||||
Romeo + Juliet|1996|148||Leonardo DiCaprio|||
Phone Booth|2002|98|||||
We Were Soldiers|2002|115|||||
EuroTrip|2004|23|||||
Match Point|2005|86|||||
A Good Year|2006|42|||||
Revolutionary Road|2008|80||Leonardo DiCaprio|||
Saw V|2008|118|s x?||||
Star Wars: The Clone Wars|2008|68|a s d?|Samuel L. Jackson|||The Clone Wars
17 Again|2009|140|||||
Julie & Julia|2009|130|m?|Meryl Streep|||
Lion|2016|141|||||
Ratchet & Clank|2016|14|a||||
BlacKkKlansman|2018|93|||||
Anatomy of a Fall|2023|49|||||
The Garfield Movie|2024|257|a s?|Samuel L. Jackson|||
Backrooms|2026|400|x||||
Strangers on a Train|1951|7|||||
To Catch a Thief|1955|4|||||
Willy Wonka & the Chocolate Factory|1971|6|m||||
The Omen|1976|79|x||||
Escape from New York|1981|50|||||
Superman III|1983|80|s h||||
Romancing the Stone|1984|115|m?||||
Police Academy|1984|150|||||
Lethal Weapon 2|1989|228|s||||
Wild at Heart|1990|15|||||
The Remains of the Day|1993|64|||||
In the Line of Fire|1993|187|||||
Cliffhanger|1993|255|||||
Dead Man|1995|1|||||
101 Dalmatians|1996|321|d||||
Star Trek: Insurrection|1998|118|s||||Insurrection
The Insider|1999|60|d?||||
Dogma|1999|45|||||
South Park: Bigger, Longer & Uncut|1999|83|a m||||South Park,Bigger Longer & Uncut
Final Destination 2|2003|91|s x||||
Shanghai Knights|2003|88|s d?||||
American Wedding|2003|231|s||||
Around the World in 80 Days|2004|73|d||||
National Treasure|2004|348|d||||
Good Night, and Good Luck|2005|55|||||
The Illusionist|2006|88|||||
Click|2006|269|||||
Mongol|2007|26|||||
4 Months, 3 Weeks and 2 Days|2007|10|||||
Elizabeth: The Golden Age|2007|76|s||||Elizabeth,The Golden Age
Knocked Up|2007|220|||||
Hellboy II: The Golden Army|2008|168|s h x?||||Hellboy II,The Golden Army
The Day the Earth Stood Still|2008|233|||||
The White Ribbon|2009|19|||||
Predators|2010|127|s x||||
The Last Airbender|2010|320|||||
Percy Jackson & the Olympians: The Lightning Thief|2010|226|||||Percy Jackson & the Olympians,The Lightning Thief
My Week with Marilyn|2011|35|m?||||
Wrath of the Titans|2012|302|||||
Dark Shadows|2012|246|x?||||
Jack Reacher|2012|218||Tom Cruise|||
This Is the End|2013|127|x?||||
Escape Plan|2013|137|||||
Big Eyes|2014|29|m?||||
The Monuments Men|2014|159|||||
Creed|2015|174|s||||
Joy|2015|101|m?||||
Pixels|2015|245|||||
Trolls|2016|347|a m||||
Ghostbusters|2016|229|s? h? x?||||
Annihilation|2018|43|x||||
Marriage Story|2019|2|||||
The Boss Baby: Family Business|2021|147|a s||||The Boss Baby,Family Business
Ghostbusters: Afterlife|2021|204|s h? x?||||Ghostbusters,Afterlife
28 Years Later|2025|151|s x||||
La Grande Vadrouille|1966|33|||||
The Day of the Jackal|1973|16|||||
The King of Comedy|1982|2|||||
Leaving Las Vegas|1995|50|||||
Dragonheart|1996|115|||||
Donnie Brasco|1997|125|||||
Boys Don't Cry|1999|21|||||
Shanghai Noon|2000|99|d?||||
The Time Machine|2002|124|||||
Girl with a Pearl Earring|2003|31|||||
Freddy vs. Jason|2003|117|s x?||||
Ray|2004|124|m?||||
Capote|2005|50|||||
The 40-Year-Old Virgin|2005|177|||||
Transporter 2|2005|89|s||||
She's the Man|2006|57|||||
27 Dresses|2008|163|||||
Seven Pounds|2008|170||Will Smith|||
Frost/Nixon|2008|27|||||
Hannah Montana: The Movie|2009|169|s? d m?||||Hannah Montana,The Movie
Agora|2009|39|||||
Open Season 2|2008|9|a s||||
Saw 3D|2010|136|s x||||
No Strings Attached|2011|149|||||
Jack the Giant Slayer|2013|198|||||
Gangster Squad|2013|105|||||
Spring Breakers|2012|32|||||
The Lobster|2015|18|||||
Love, Simon|2018|67|||||
First Man|2018|106|||||
The Power of the Dog|2021|0|||||
The Zone of Interest|2023|53|||||
Furiosa: A Mad Max Saga|2024|174|s?||||Furiosa,A Mad Max Saga
Emilia Pérez|2024|16|m?||||
Kung Fu Panda 4|2024|548|a s||||
Dune: Part Three|2026|374|s||||Part Three
The Seven Year Itch|1955|12|m?||||
Anatomy of a Murder|1959|8|||||
The Guns of Navarone|1961|29|||||
Marnie|1964|7|||||
Z|1969|17|||||
The Way of the Dragon|1972|130|||||
Mad Max 2|1981|24|s||||
The Right Stuff|1983|21|||||
Paris, Texas|1984|4|||||
Conan the Destroyer|1984|29|s||||
The Running Man|1987|38|||||
Twins|1988|217|||||
Clerks|1994|4|||||
A Goofy Movie|1995|38|a d m||||
Casper|1995|290|a? x?||||
Primal Fear|1996|103|||||
Absolute Power|1997|93|||||
The Jackal|1997|159|||||
My Best Friend's Wedding|1997|299||Julia Roberts|||
Enemy of the State|1998|251|d?|Will Smith|||
Cruel Intentions|1999|76|||||
Analyze This|1999|177|||||
Miss Congeniality|2000|213||Sandra Bullock|||
Bridget Jones's Diary|2001|282|||||
Hero|2002|177|||||
Scooby-Doo|2002|275|a? x?||||
Elf|2003|233|||||
The Machinist|2004|8|||||
Catwoman|2004|82|s? h||||
Garfield: The Movie|2004|208|a?||||Garfield,The Movie
House of Wax|2005|70|x||||
A History of Violence|2005|61|||||
Hoodwinked!|2005|110|a m?||||
Crank|2006|43|||||
The Mist|2007|57|x||||
1408|2007|133|x|Samuel L. Jackson|||
National Treasure: Book of Secrets|2007|459|s d||||National Treasure,Book of Secrets
Jumper|2008|225||Samuel L. Jackson|||
Get Smart|2008|230|m?||||
Orphan|2009|79|x||||
Law Abiding Citizen|2009|128|||||
Machete|2010|46|s?||||
The Town|2010|154|||||
Eat Pray Love|2010|205||Julia Roberts|||
Salt|2010|294|||||
Unknown|2011|136|||||
Tinker Tailor Soldier Spy|2011|81|||||
Super 8|2011|260|x?||||
Just Go with It|2011|215|||||
Pitch Perfect|2012|115|m?||||
Battleship|2012|303|||||
Total Recall|2012|212|||||
Saving Mr. Banks|2013|118|d|Tom Hanks|||
About Time|2013|88|||||
Olympus Has Fallen|2013|170|||||
White House Down|2013|205|||||
RoboCop|2014|243|s? h?|Samuel L. Jackson|||
Stand by Me Doraemon|2014|183|a||||
Transcendence|2014|103|||||
The Intern|2015|197|||||
Assassin's Creed|2016|241|||||
The Accountant|2016|155|||||
Now You See Me 2|2016|335|s||||
Ghost in the Shell|2017|170|||||
Mother!|2017|44|x||||
Isle of Dogs|2018|73|a||||
Tomb Raider|2018|275|s?||||
Mamma Mia! Here We Go Again|2018|482|s m|Meryl Streep|||
Men in Black: International|2019|254|h?||||Men in Black,International
Detective Pikachu|2019|433|a?||||
The Gentlemen|2019|126|||||
Free Guy|2021|332|d?||||
The King's Man|2021|126|s? d?||||
For Whom the Bell Tolls|1943|18|||||
Quo Vadis|1951|21|||||
Fahrenheit 451|1966|1|||||
The Last Picture Show|1971|29|||||
Sophie's Choice|1982|30||Meryl Streep|||
Trading Places|1983|121|||||
The Sacrifice|1986|0|||||
1492: Conquest of Paradise|1992|7|||||1492,Conquest of Paradise
In the Name of the Father|1993|66|||||
This Boy's Life|1993|4||Leonardo DiCaprio|||
Assassins|1995|83|||||
Cube|1997|9|x||||
City of Angels|1998|199|||||
Ronin|1998|71|||||
Zoolander|2001|61|||||
The Dreamers|2003|24|||||
Lara Croft: Tomb Raider – The Cradle of Life|2003|160|s||||Tomb Raider – The Cradle of Life
Anacondas: The Hunt for the Blood Orchid|2004|71|s x?||||Anacondas,The Hunt for the Blood Orchid
Joyeux Noël|2005|20|||||
Open Season 3|2010|8|a s||||
Easy A|2010|75|||||
Shame|2011|20|||||
Planes: Fire & Rescue|2014|147|a s||||Planes,Fire & Rescue
Johnny English Strikes Again|2018|159|s||||
Annabelle Comes Home|2019|231|s x||||
The Two Popes|2019|1|||||
The SpongeBob Movie: Sponge on the Run|2020|5|a?||||Sponge on the Run
Zack Snyder's Justice League|2021|16|h||||
Triangle of Sadness|2022|33|||||
Aquaman and the Lost Kingdom|2023|440|s h||||
Wonka|2023|635|s? m||||
The Brutalist|2024|51|||||
Kingdom of the Planet of the Apes|2024|397|s d?||||
Suspicion|1941|4|||||
Romeo and Juliet|1968|39|||||
Serpico|1973|30|||||
Magnum Force|1973|45|s||||
Alice Doesn't Live Here Anymore|1974|19|m?||||
A Bridge Too Far|1977|51|||||
Death on the Nile|1978|18|||||
Caligula|1979|10|||||
Mad Max Beyond Thunderdome|1985|36|s||||
The Goonies|1985|65|||||
Ferris Bueller's Day Off|1986|71|||||
Raising Arizona|1987|29|||||
Angel Heart|1987|17|x||||
They Live|1988|13|x?||||
Child's Play|1988|44|x?||||
Kindergarten Cop|1990|202|||||
My Own Private Idaho|1991|8|||||
Three Colours: Blue|1993|2|||||Three Colours
Three Colours: Red|1994|4|||||
Star Trek Generations|1994|118|s||||
Judge Dredd|1995|114|h?||||
Outbreak|1995|190|||||
Ace Ventura: When Nature Calls|1995|212|s|Jim Carrey|||When Nature Calls
Sleepers|1996|166||Brad Pitt|||
Austin Powers: The Spy Who Shagged Me|1999|312|s||||Austin Powers,The Spy Who Shagged Me
Stuart Little|1999|300|a?||||
Gone in 60 Seconds|2000|237|d?||||
The Royal Tenenbaums|2001|71|d? m?||||
K-19: The Widowmaker|2002|66||Harrison Ford|||K-19,The Widowmaker
Panic Room|2002|197|||||
Idiocracy|2006|0|||||
The Wild|2006|102|a d||||
Final Destination 3|2006|119|s x||||
Charlie Wilson's War|2007|120||Tom Hanks,Julia Roberts|||
Asterix at the Olympic Games|2008|133|s||||
The Other Boleyn Girl|2008|78|||||
Marley & Me|2008|248|||||
The Lovely Bones|2009|94|||||
A Christmas Carol|2009|325|a d|Jim Carrey|||
He's Just Not That into You|2009|181|||||
The Sorcerer's Apprentice|2010|215|d||||
Little Fockers|2010|311|s||||
The Muppets|2011|176|s? d m?||||
Limitless|2011|162|||||
Horrible Bosses|2011|210|||||
Resident Evil: Retribution|2012|240|s x?||||Retribution
G.I. Joe: Retaliation|2013|376|s||||Retaliation
The Hangover Part III|2013|362|s||||
Prisoners|2013|122|||||
Hansel & Gretel: Witch Hunters|2013|226|x||||Hansel & Gretel,Witch Hunters
Hercules|2014|245|h?||||
Goosebumps|2015|158|x?||||
Hell or High Water|2016|38|||||
The Nice Guys|2016|63|||||
London Has Fallen|2016|206|s||||
Valerian and the City of a Thousand Planets|2017|226|||||
Wonder|2017|315||Julia Roberts|||
Portrait of a Lady on Fire|2019|12|||||
Maleficent: Mistress of Evil|2019|492|s d||||Maleficent,Mistress of Evil
West Side Story|2021|76|d? m|||Steven Spielberg|
The Whale|2022|58|||||
How to Train Your Dragon|2025|637|a?||||
Mildred Pierce|1945|6|||||
Gilda|1946|6|||||
Tora! Tora! Tora!|1970|37|||||
Bedknobs and Broomsticks|1971|18|a? d m||||
The Rocky Horror Picture Show|1975|170|m x?||||
1941|1979|95||||Steven Spielberg|
An American Werewolf in London|1981|62|x?||||
Pink Floyd – The Wall|1982|22|m||||
Poltergeist|1982|122|x||||
The Killing Fields|1984|35|||||
Working Girl|1988|103|m?|Harrison Ford|||
Dangerous Liaisons|1988|35|||||
A Bronx Tale|1993|17|||||
The Basketball Diaries|1995|2||Leonardo DiCaprio|||
Daylight|1996|159|||||
Marvin's Room|1996|30||Leonardo DiCaprio,Meryl Streep|||
The People vs. Larry Flynt|1996|43|||||
Boogie Nights|1997|43|||||
K-PAX|2001|65|||||
Scary Movie 2|2001|141|s x?||||
Step Up|2006|114|d? m?||||
Lucky Number Slevin|2006|56|||||
Antichrist|2009|7|x||||
The Mechanic|2011|76|||||
The Judge|2014|84|||||
Mortal Kombat|2021|84|s?||||
Strange World|2022|75|a d x?||||
Migration|2023|301|a||||
The Wild Robot|2024|334|a||||
Sentimental Value|2025|24|||||
20,000 Leagues Under the Sea|1954|28|d||||
Pather Panchali|1955|21|||||
The Nun's Story|1959|13|||||
Fist of Fury|1972|100|||||
Frenzy|1972|13|||||
Deliverance|1972|46|||||
The Outlaw Josey Wales|1976|32|||||
All That Jazz|1979|38|m||||
Friday the 13th Part 2|1981|22|s x||||
Friday the 13th Part III|1982|37|s x||||
The Verdict|1982|54|||||
48 Hrs.|1982|79|||||
WarGames|1983|125|||||
Peggy Sue Got Married|1986|42|||Jim Carrey||
The Color of Money|1986|52|s d?|Tom Cruise|||
Fatal Attraction|1987|332|||||
Red Heat|1988|35|||||
Willow|1988|138|d?||||
Tango & Cash|1989|120|||||
Field of Dreams|1989|84|||||
Awakenings|1990|109||Robin Williams|||
Army of Darkness|1992|22|s x?||||
Twin Peaks: Fire Walk with Me|1992|4|s? x||||Twin Peaks,Fire Walk with Me
Sister Act|1992|232|d? m?||||
The Firm|1993|270||Tom Cruise|||
Chungking Express|1994|1|||||
La Haine|1995|15|||||
Twister|1996|499|||||
The Edge|1997|43|||||
The Game|1997|109|||||
What Dreams May Come|1998|75||Robin Williams|||
Lethal Weapon 4|1998|285|s||||
Wrong Turn|2003|29|x||||
Serenity|2005|40|s||||
Doom|2005|59|x||||
Scary Movie 4|2006|179|s x?||||
Hot Fuzz|2007|81|||||
Sunshine|2007|35|||||
21|2008|160|||||
Journey to the Center of the Earth|2008|245|s?||||
Grown Ups|2010|272|||||
The Skin I Live In|2011|34|x||||
Flight|2012|162|||||
Mirror Mirror|2012|183||Julia Roberts|||
Cloudy with a Chance of Meatballs 2|2013|274|a s||||
The Family|2013|78|||||
The Secret Life of Walter Mitty|2013|188|||||
Still Alice|2014|45|||||
Wild Tales|2014|37|||||
Jack Ryan: Shadow Recruit|2014|136|s?||||Jack Ryan,Shadow Recruit
Teenage Mutant Ninja Turtles|2014|485|s? h?||||
22 Jump Street|2014|331|s||||
The Little Prince|2015|98|a||||
The BFG|2016|200|d|||Steven Spielberg|
Sausage Party|2016|141|a||||
Jack Reacher: Never Go Back|2016|162|s|Tom Cruise|||Jack Reacher,Never Go Back
Deepwater Horizon|2016|125|||||
Miss Peregrine's Home for Peculiar Children|2016|318||Samuel L. Jackson|||
Central Intelligence|2016|217|||||
Dangal|2016|303|d||||
Storks|2016|183|a||||
The Disaster Artist|2017|30|m?||||
Paddington 2|2017|290|a? s||||
Maze Runner: The Death Cure|2018|288|s||||The Death Cure
Smallfoot|2018|214|a m?||||
Peter Rabbit|2018|358|a?||||
Pain and Glory|2019|37|||||
Zombieland: Double Tap|2019|125|s x?||||Zombieland,Double Tap
Glass|2019|247|s h?|Samuel L. Jackson|||
The Conjuring: The Devil Made Me Do It|2021|206|s x||||The Conjuring,The Devil Made Me Do It
The Banshees of Inisherin|2022|52|m?||||
Asteroid City|2023|54||Tom Hanks|||
Scream VI|2023|169|s x||||
Alien: Romulus|2024|351|s d? x||||Romulus
Mufasa: The Lion King|2024|723|a? s d m||||Mufasa,The Lion King
Born Yesterday|1950|4|m?||||
Invasion of the Body Snatchers|1956|3|x||||
The Man Who Shot Liberty Valance|1962|8|||||
Reds|1981|40|||||
An Officer and a Gentleman|1982|190|||||
Blood Simple|1984|4|||||
A Nightmare on Elm Street 3: Dream Warriors|1987|45|s x||||A Nightmare on Elm Street 3,Dream Warriors
The Pelican Brief|1993|195||Julia Roberts|||
Carlito's Way|1993|64|||||
Hackers|1995|8|||||
Total Eclipse|1995|0||Leonardo DiCaprio|||
Clueless|1995|88|||||
Practical Magic|1998|94||Sandra Bullock|||
The Count of Monte Cristo|2002|75|d?||||
The League of Extraordinary Gentlemen|2003|179|h?||||
How to Lose a Guy in 10 Days|2003|178|||||
Anchorman: The Legend of Ron Burgundy|2004|91|||||Anchorman,The Legend of Ron Burgundy
Inside Man|2006|184|||||
Dreamgirls|2006|155|m||||
United 93|2006|78|||||
Flags of Our Fathers|2006|66|||||
Marie Antoinette|2006|61|||||
The Ant Bully|2006|55|a|Julia Roberts,Meryl Streep|||
P.S. I Love You|2007|157|||||
Eagle Eye|2008|178|||||
The Happening|2008|163|x?||||
A Serious Man|2009|31|||||
An Education|2009|26|||||
Drag Me to Hell|2009|91|x?||||
Saw VI|2009|70|s x||||
Bride Wars|2009|116|||||
Jennifer's Body|2009|32|x?||||
Remember Me|2010|56|||||
The Ides of March|2011|76|||||
Happy Feet Two|2011|159|a s m?|Robin Williams,Brad Pitt|||
Mars Needs Moms|2011|39|a d||||
Beasts of the Southern Wild|2012|23|||||
The Mortal Instruments: City of Bones|2013|95|||||The Mortal Instruments,City of Bones
A Million Ways to Die in the West|2014|87|||||
Inherent Vice|2014|15|||||
The Square|2017|10|||||
Midsommar|2019|48|x||||
Trolls World Tour|2020|49|a s m||||
Guillermo del Toro's Pinocchio|2022|0|a m||||
Five Nights at Freddy's|2023|298|x||||
Blue Beetle|2023|131|h||||
The Beekeeper|2024|163|||||
Frankenstein|2025|1|x||||
Elio|2025|154|a p d||||
Smurfs|2025|124|a s? m?||||
How to Marry a Millionaire|1953|8|||||
The Hustler|1961|8|||||
Bullitt|1968|42|||||
Soylent Green|1973|4|||||
Blazing Saddles|1974|120|||||
Jaws 2|1978|209|s x||||
The Tin Drum|1979|13|||||
The Cannonball Run|1981|160|||||
The Year of Living Dangerously|1982|3|||||
Sudden Impact|1983|150|s||||
When Father Was Away on Business|1985|0|||||
Red Sonja|1985|7|s?||||
Down by Law|1986|1|||||
Evil Dead II|1987|6|s x?||||
Hellraiser|1987|30|x||||
The Naked Gun: From the Files of Police Squad!|1988|152|s||||The Naked Gun,From the Files of Police Squad!
DuckTales the Movie: Treasure of the Lost Lamp|1990|18|a||||DuckTales the Movie,Treasure of the Lost Lamp
Lethal Weapon 3|1992|322|s||||
The Net|1995|111||Sandra Bullock|||
A Time to Kill|1996|152||Sandra Bullock,Samuel L. Jackson|||
Austin Powers: International Man of Mystery|1997|68|||||International Man of Mystery
The Messenger: The Story of Joan of Arc|1999|67|||||The Messenger,The Story of Joan of Arc
End of Days|1999|212|x?||||
Runaway Bride|1999|310|d?|Julia Roberts|||
Pitch Black|2000|53|x?||||
Gosford Park|2001|88|||||
Behind Enemy Lines|2001|122|||||
XXX|2002|277|||Samuel L. Jackson||
The Sum of All Fears|2002|194|s?||||
The Room|2003|5|||||
The Return|2003|4|||||
Bad Santa|2003|76|||||
The Rundown|2003|81|||||
Charlie's Angels: Full Throttle|2003|259|s||||Charlie's Angels,Full Throttle
S.W.A.T.|2003|208||Samuel L. Jackson|||
Kung Fu Hustle|2004|105|||||
Wedding Crashers|2005|288|||||
Poseidon|2006|181|||||
Barnyard|2006|119|a||||
Snakes on a Plane|2006|62|x?|Samuel L. Jackson|||
Michael Clayton|2007|93|||||
RocknRolla|2008|25|||||
You Don't Mess with the Zohan|2008|204|||||
The Final Destination|2009|187|s x||||
A Serbian Film|2010|0|x||||
Real Steel|2011|299|d?||||
Sucker Punch|2011|90|||||
The Woman in Black|2012|129|x||||
Jobs|2013|42|||||
Don Jon|2013|41|||||
Kick-Ass 2|2013|61|s h|Jim Carrey|||
Philomena|2013|100|||||
The Purge|2013|91|x?||||
Need for Speed|2014|203|d?||||
Knock Knock|2015|6|||||
Focus|2015|168||Will Smith|||
Shaun the Sheep Movie|2015|106|a||||
The Divergent Series: Insurgent|2015|297|s||||The Divergent Series,Insurgent
Kubo and the Two Strings|2016|78|a m?||||
Gods of Egypt|2016|151|||||
The 5th Wave|2016|111|||||
10 Cloverfield Lane|2016|110|x||||
Don't Breathe|2016|158|x||||
Independence Day: Resurgence|2016|390|s||||Independence Day,Resurgence
The Death of Stalin|2017|25|||||
Life|2017|100|x?||||
Geostorm|2017|223|||||
Rampage|2018|428|||||
Rocketman|2019|195|m||||
Bad Boys for Life|2020|426|s|Will Smith|||
Nobody|2021|58|||||
The Black Phone|2021|161|x||||
Babylon|2022|65||Brad Pitt|||
Scream|2022|138|s x||||
Beetlejuice Beetlejuice|2024|452|s x?||||
Hamnet|2025|109|||||
Lilo & Stitch|2025|1038|a? d||||
Weapons|2025|270|x?||||
The Song of Bernadette|1943|6|||||
To Have and Have Not|1944|5|||||
Rio Bravo|1959|6|||||
How the West Was Won|1962|50|||||
They Shoot Horses, Don't They?|1969|13|m?||||
New York, New York|1977|16|m?||||
Julia|1977|21|||Meryl Streep||
The Boys from Brazil|1978|28|||||
On Golden Pond|1981|119|||||
Christine|1983|21|x||||
A Nightmare on Elm Street 2: Freddy's Revenge|1985|30|s x||||A Nightmare on Elm Street 2,Freddy's Revenge
The Accused|1988|32|||||
Crimes and Misdemeanors|1989|18|||||
Glory|1989|27|||||
A Perfect World|1993|135|||||
Arizona Dream|1993|0|||||
Little Buddha|1993|48|||||
While You Were Sleeping|1995|182||Sandra Bullock|||
The Postman|1997|30|||||
Quest for Camelot|1998|38|a m||||
28 Days|2000|62||Sandra Bullock|||
Swordfish|2001|147|||||
Ali|2001|88||Will Smith|||
The Man Who Wasn't There|2001|19|||||
Spy Game|2001|143||Brad Pitt|||
The Tuxedo|2002|104|||||
The Texas Chainsaw Massacre|2003|107|s? x||||
The Cat in the Hat|2003|134|||||
The Princess Diaries 2: Royal Engagement|2004|135|s d||||The Princess Diaries 2,Royal Engagement
Elizabethtown|2005|52|||||
The Interpreter|2005|163|||||
Syriana|2005|94|||||
Hostel|2005|82|x||||
The Good Shepherd|2006|100|||||
Gone Baby Gone|2007|35|||||
The Assassination of Jesse James by the Coward Robert Ford|2007|15||Brad Pitt|||
The Forbidden Kingdom|2008|128|||||
Transporter 3|2008|113|s||||
City of Ember|2008|18|||||
The Kids Are All Right|2010|35|m?||||
We Bought a Zoo|2011|120|||||
What to Expect When You're Expecting|2012|84|||||
The Pirates! In an Adventure with Scientists!|2012|123|a||||
Red 2|2013|148|s||||
Inside Llewyn Davis|2013|33|m?||||
Parker|2013|46|||||
Selma|2014|68|||||
The Nutcracker and the Four Realms|2018|174|d||||
The Lego Movie 2: The Second Part|2019|200|a s||||The Lego Movie 2,The Second Part
Scoob!|2020|28|a s? h? x?||||
Wish Dragon|2021|26|a||||
The Fabelmans|2022|46||||Steven Spielberg|
Nosferatu|2024|182|x||||
Ballerina|2025|140|s? m?||||
It's a Mad, Mad, Mad, Mad World|1963|60|||||
Torn Curtain|1966|13|||||
The Dirty Dozen|1967|45|||||
Five Easy Pieces|1970|18|||||
The Getaway|1972|37|||||
The Lord of the Rings|1978|33|a||||
Animal House|1978|142|||||
The Warriors|1979|22|||||
The Castle of Cagliostro|1979|4|a s||||
Escape to Victory|1981|28|||||
Monty Python's The Meaning of Life|1983|43|m?||||
Friday the 13th: The Final Chapter|1984|33|s x||||Friday the 13th,The Final Chapter
Beverly Hills Cop II|1987|300|s||||
The Dead Pool|1988|39|s||Jim Carrey||
Another 48 Hrs.|1990|154|s||||
Point Break|1991|84|||||
The Fisher King|1991|72|m?|Robin Williams|||
A League of Their Own|1992|132||Tom Hanks|||
Under Siege|1992|157|||||
Universal Soldier|1992|120|||||
Beethoven|1992|147|||||
Addams Family Values|1993|111|s||||
Tombstone|1993|73|||||
Les Visiteurs|1993|99|||||
Three Colours: White|1994|1|||||
Whisper of the Heart|1995|37|a m?||||
Lolita|1997|1|||||
Cats Don't Dance|1997|4|a m||||
Event Horizon|1997|47|x||||
Dante's Peak|1997|178|||||
Following|1998|0|||||
The Straight Story|1999|6|d||||
Any Given Sunday|1999|100|||||
Entrapment|1999|212|||||
102 Dalmatians|2000|184|s d||||
The Perfect Storm|2000|329|||||
Spy Kids|2001|148|||||
Return to Never Land|2002|115|a s||||
Memories of Murder|2003|12|||||
Freaky Friday|2003|161|d||||
Bad Boys II|2003|273|s|Will Smith|||
District 13|2004|11|||||
Bridget Jones: The Edge of Reason|2004|265|s||||Bridget Jones,The Edge of Reason
The Chronicles of Riddick|2004|116|s x?||||
9th Company|2005|26|||||
Black Book|2006|27|||||
August Rush|2007|65|m?|Robin Williams|||
Eastern Promises|2007|56|||||
Norbit|2007|159|||||
Beverly Hills Chihuahua|2008|149|d||||
Mary and Max|2009|2|a||||
Moon|2009|10|||||
Underworld: Rise of the Lycans|2009|91|s? x?||||Underworld,Rise of the Lycans
The Ugly Truth|2009|205|||||
Wall Street: Money Never Sleeps|2010|135|s||||Wall Street,Money Never Sleeps
The Other Guys|2010|171||Samuel L. Jackson|||
The A-Team|2010|177|||||
Sex and the City 2|2010|295|s||||
Arthur Christmas|2011|147|a||||
Gnomeo & Juliet|2011|194|a d? m?||||
Cowboys & Aliens|2011|175||Harrison Ford|||
ParaNorman|2012|109|a x?||||
Journey 2: The Mysterious Island|2012|335|s||||Journey 2,The Mysterious Island
Mama|2013|148|x||||
August: Osage County|2013|74||Julia Roberts,Meryl Streep|||August,Osage County
47 Ronin|2013|152|||||
Sin City: A Dame to Kill For|2014|41|s||||Sin City,A Dame to Kill For
Chef|2014|50|||||
Wild|2014|52|||||
Black Mass|2015|100|||||
Spy|2015|236|||||
Hail, Caesar!|2016|64|||||
Elle|2016|13|||||
Teenage Mutant Ninja Turtles: Out of the Shadows|2016|246|s h?||||Teenage Mutant Ninja Turtles,Out of the Shadows
The Girl on the Train|2016|173|||||
A Fantastic Woman|2017|4|m?||||
Loving Vincent|2017|42|a||||
XXX: Return of Xander Cage|2017|346|s|Samuel L. Jackson|||XXX,Return of Xander Cage
Hereditary|2018|90|x||||
The Predator|2018|160|s x?||||
Shoplifters|2018|73|||||
Us|2019|256|x?||||
Glass Onion: A Knives Out Mystery|2022|15|s||||Glass Onion,A Knives Out Mystery
Death on the Nile|2022|137|s d?||||
Suzume|2022|315|a||||
The Creator|2023|104|d?||||
Shazam! Fury of the Gods|2023|134|s h||||
The Holdovers|2023|46|m?||||
The Hunger Games: The Ballad of Songbirds & Snakes|2023|364|s? m?||||The Ballad of Songbirds & Snakes
Bugonia|2025|44|||||
The Awful Truth|1937|3|||||
Yankee Doodle Dandy|1942|6|m||||
The Red Shoes|1948|5|m?||||
Red River|1948|5|||||
Batman|1966|4|s h||||
Barbarella|1968|6|||||
Funny Girl|1968|59|m||||
Sleeper|1973|18|||||
The Way We Were|1973|50|||||
The Wicker Man|1973|1|m? x||||
Excalibur|1981|47|||||
Halloween II|1981|26|s x||||
After Hours|1985|11|||||
Labyrinth|1986|34|d? m?||||
9½ Weeks|1986|100|||||
The Brave Little Toaster|1987|2|a m||||
Sex, Lies, and Videotape|1989|37|||||
Days of Thunder|1990|158||Tom Cruise|||
Falling Down|1993|96|||||
Super Mario Bros.|1993|39|||||
Hard Target|1993|74|||||
The Client|1994|118|||||
Maverick|1994|183|||||
Don Juan DeMarco|1994|69|||||
Balto|1995|11|a||||
The Bone Collector|1999|152|||||
Pay It Forward|2000|56|||||
Dude, Where's My Car?|2000|73|||||
From Hell|2001|75|x||||
Agent Cody Banks|2003|59|||||
13 Going on 30|2004|96|||||
Secret Window|2004|92|x||||
The Amityville Horror|2005|108|x||||
The Ring Two|2005|164|s x||||
Cinderella Man|2005|108|d?||||
North Country|2005|25|||||
Garfield: A Tail of Two Kitties|2006|143|a? s||||A Tail of Two Kitties
30 Days of Night|2007|76|x?||||
Becoming Jane|2007|39|||||
Death Race|2008|76|s?||||
Friday the 13th|2009|93|s? x||||
Letters to Juliet|2010|80|||||
Love & Other Drugs|2010|105|||||
The Last Song|2010|89|d?||||
A Dangerous Method|2011|30|||||
The Lincoln Lawyer|2011|87|||||
New Year's Eve|2011|142|||||
Warrior|2011|23|||||
Stoker|2013|12|||||
Ender's Game|2013|126||Harrison Ford|||
The Internship|2013|94|||||
Justin and the Knights of Valour|2013|19|a||||
The Book Thief|2013|77|||||
Foxcatcher|2014|19|||||
I, Daniel Blake|2016|16|||||
King Arthur: Legend of the Sword|2017|149|||||King Arthur,Legend of the Sword
Power Rangers|2017|142|s? h?||||
The Lego Ninjago Movie|2017|124|a s? h?||||
Rambo: Last Blood|2019|92|s||||Last Blood
Belfast|2021|49|||||
House of Gucci|2021|153|||||
Moonfall|2022|67|||||
Past Lives|2023|43|||||
Madame Web|2024|100|h||||
Mickey 17|2025|134|||||
Disclosure Day|2026|248||||Steven Spielberg|
And God Created Woman|1956|12|||||
The Manchurian Candidate|1962|3|||||
Mutiny on the Bounty|1962|14|||||
The Producers|1967|2|m?||||
Little Big Man|1970|32|||||
The Man Who Would Be King|1975|11|||||
Nineteen Eighty-Four|1984|8|||||
The NeverEnding Story|1984|100|||||
A Room with a View|1985|60|||||
Moonstruck|1987|122|m?||||
Midnight Run|1988|82|||||
All Dogs Go to Heaven|1989|27|a m||||
Honey, I Shrunk the Kids|1989|223|d||||
RoboCop 2|1990|46|s h?||||
Chaplin|1992|12|||||
My Cousin Vinny|1992|64|||||
Hocus Pocus|1993|53|d x?||||
Beverly Hills Cop III|1994|119|s||||
The Specialist|1994|170|||||
Crimson Tide|1995|157|||||
Shine|1996|36|m?||||
Ransom|1996|310|d?||||
Eraser|1996|242|||||
Children of Heaven|1997|2|||||
Y tu mamá también|2001|34|||||
Rat Race|2001|86|||||
Bend It Like Beckham|2002|92|||||
Unfaithful|2002|119|||||
Spring, Summer, Fall, Winter... and Spring|2003|10|||||
Anger Management|2003|196|||||
The Punisher|2004|55|s? h?||||
Before Sunset|2004|16|s||||
The Phantom of the Opera|2004|155|m?||||
Just like Heaven|2005|103|||||
The Hitchhiker's Guide to the Galaxy|2005|104|d?||||
Flightplan|2005|223|d?||||
Tales from Earthsea|2006|76|a||||
The Wind That Shakes the Barley|2006|26|||||
The Darjeeling Limited|2007|35|||||
Aliens vs. Predator: Requiem|2007|130|s x||||Aliens vs. Predator,Requiem
The Kite Runner|2007|75|||||
Righteous Kill|2008|79|||||
The Road|2009|28|||||
9|2009|49|a||||
A Nightmare on Elm Street|2010|118|s? x||||
Unstoppable|2010|168|||||
Killer Elite|2011|56|||||
Immortals|2011|227|||||
Dredd|2012|42|s? h?||||
Project X|2012|103|||||
Sinister|2012|88|x||||
Taken 2|2012|376|s||||
Underworld: Awakening|2012|160|s x?||||Awakening
The Fifth Estate|2013|9|d?||||
Machete Kills|2013|18|s||||
Warm Bodies|2013|117|x?||||
The Heat|2013|230||Sandra Bullock|||
Magic in the Moonlight|2014|51|||||
The Purge: Anarchy|2014|112|s x?||||The Purge,Anarchy
Dracula Untold|2014|220|x?||||
Child 44|2015|13|||||
The Walk|2015|61|||||
Pan|2015|152|s?||||
Fences|2016|64|||||
Snowden|2016|37|||||
Jackie|2016|37|||||
Ben-Hur|2016|94|||||
The Magnificent Seven|2016|162|||||
Resident Evil: The Final Chapter|2016|314|s x?||||The Final Chapter
The Florida Project|2017|11|||||
My Little Pony: The Movie|2017|61|a m||||My Little Pony,The Movie
Happy Death Day|2017|126|x?||||
Christopher Robin|2018|198|a? d||||
Crazy Rich Asians|2018|239|||||
The Addams Family|2019|204|a s? x?||||
Pet Sematary|2019|113|x||||
Kraven the Hunter|2024|62|h||||
Lost Horizon|1937|4|||||
The Barefoot Contessa|1954|3|||||
An Affair to Remember|1957|4|||||
The Misfits|1961|4|||||
A Countess from Hong Kong|1967|1|||||
True Grit|1969|31|||||
Johnny Got His Gun|1971|1|||||
Everything You Always Wanted to Know About Sex* (*But Were Afraid to Ask)|1972|18|||||
The Message|1976|5|||||
King Kong|1976|91|x?||||
Silkwood|1983|36||Meryl Streep|||
A Passage to India|1984|40|||||
Prizzi's Honor|1985|27|m?||||
Cobra|1986|160|x?||||
Children of a Lesser God|1986|102|||||
Masters of the Universe|1987|17|h?||||
The Lost Boys|1987|32|x?||||
A Nightmare on Elm Street 4: The Dream Master|1988|49|s x||||A Nightmare on Elm Street 4,The Dream Master
Steel Magnolias|1989|97||Julia Roberts|||
Child's Play 2|1990|36|s x||||
Hot Shots!|1991|181|||||
Sleeping with the Enemy|1991|175||Julia Roberts|||
Father of the Bride|1991|129|d?||||
The Crying Game|1992|71|||||
Robin Hood: Men in Tights|1993|72|||||Men in Tights
The Adventures of Priscilla, Queen of the Desert|1994|30|||||
Bullets Over Broadway|1994|38|||||
Species|1995|113|x||||
Everyone Says I Love You|1996|10|m|Julia Roberts|||
I Still Know What You Did Last Summer|1998|84|s x||||
Dark City|1998|27|||||
Before Night Falls|2000|8|||||
Space Cowboys|2000|129|||||
Coyote Ugly|2000|114|d? m?||||
Me, Myself & Irene|2000|149||Jim Carrey|||
The Score|2001|114|||||
Two Weeks Notice|2002|199||Sandra Bullock|||
John Q.|2002|102|||||
One Hour Photo|2002|52||Robin Williams|||
The Life of David Gale|2003|39|||||
Gothika|2003|142|x||||
Peter Pan|2003|122|||||
The Manchurian Candidate|2004|96||Meryl Streep|||
The Grudge|2004|187|x||||
Dawn of the Dead|2004|102|x?||||
Miss Congeniality 2: Armed and Fabulous|2005|101|s|Sandra Bullock|||Miss Congeniality 2,Armed and Fabulous
Into the Blue|2005|46|||||
Arthur and the Minimoys|2006|108|a?||||
Everyone's Hero|2006|17|a||Robin Williams||
The Counterfeiters|2007|20|||||
The Spiderwick Chronicles|2008|164|||||
Ghosts of Girlfriends Past|2009|102|||||
Confessions of a Shopaholic|2009|108|d?||||
Brüno|2009|139|s?||Harrison Ford||
The Wolfman|2010|143|x||||
Carnage|2011|30|||||
Hanna|2011|65|m?||||
The Best Exotic Marigold Hotel|2011|137|||||
Hitchcock|2012|27|||||
Abraham Lincoln: Vampire Hunter|2012|116|x?||||Abraham Lincoln,Vampire Hunter
The Last Stand|2013|48|||||
Pain & Gain|2013|86|||||
Beautiful Creatures|2013|60|||||
The Boxtrolls|2014|112|a||||
Paper Towns|2015|86|||||
Dheepan|2015|5|||||
The Huntsman: Winter's War|2016|165|s||||The Huntsman,Winter's War
The Founder|2016|24|||||
The Killing of a Sacred Deer|2017|11|x||||
Robin Hood|2018|86|||||
Dolittle|2020|251|s?||||
Promising Young Woman|2020|19|||||
The Invisible Man|2020|182|s? x||||
Jungle Cruise|2021|221|d||||
Ron's Gone Wrong|2021|61|a d?||||
Godzilla x Kong: The New Empire|2024|572|s||||Godzilla x Kong,The New Empire
Transformers One|2024|129|a||||
The SpongeBob Movie: Search for SquarePants|2025|169|a s||||Search for SquarePants
Supergirl|2026|126|s? h||||
The Devil Wears Prada 2|2026|694|s d?|Meryl Streep|||
Hoppers|2026|390|a p d||Meryl Streep||
Rudyard Kipling's Jungle Book|1942|11|||||
A Hard Day's Night|1964|14|m||||
Family Plot|1976|13|||||
The Enforcer|1976|46|s||||
Days of Heaven|1978|4|||||
...And Justice for All|1979|33|||||
Red Dawn|1984|38|||||
The Witches of Eastwick|1987|103|||||
Superman IV: The Quest for Peace|1987|37|s h||||Superman IV,The Quest for Peace
Planes, Trains and Automobiles|1987|50|||||
Bloodsport|1988|50|||||
Green Card|1990|38|d? m?||||
Gremlins 2: The New Batch|1990|42|s x?||||Gremlins 2,The New Batch
Postcards from the Edge|1990|63||Meryl Streep|||
Teenage Mutant Ninja Turtles|1990|202|h?||||
Dick Tracy|1990|163|d?||||
Double Impact|1991|80|||||
The Double Life of Veronique|1991|2|m?||||
Freddy's Dead: The Final Nightmare|1991|35|s x||||Freddy's Dead,The Final Nightmare
Buffy the Vampire Slayer|1992|17|x?||||
Manhattan Murder Mystery|1993|11|||||
Cool Runnings|1993|155|d||||
Baby's Day Out|1994|30|||||
Naked Gun 33 1/3: The Final Insult|1994|132|s||||Naked Gun 33 1/3,The Final Insult
Four Rooms|1995|4|||||
Nixon|1995|14|||||
Happy Gilmore|1996|41|||||
Jingle All the Way|1996|130|h?||||
Halloween H20: 20 Years Later|1998|75|s x||||Halloween H20,20 Years Later
Sphere|1998|73||Samuel L. Jackson|||
The Virgin Suicides|1999|10|m?||||
Bicentennial Man|1999|87|d?|Robin Williams|||
Galaxy Quest|1999|91|||||
Big Daddy|1999|235|||||
Titan A.E.|2000|37|a||||
Evolution|2001|98|||||
Confessions of a Dangerous Mind|2002|33||Julia Roberts|Brad Pitt||
Ghost Ship|2002|68|x||||
The Texas Chainsaw Massacre: The Beginning|2006|52|s? x||||The Texas Chainsaw Massacre,The Beginning
The Fountain|2006|16|||||
The Invasion|2007|40|x||||
Forgetting Sarah Marshall|2008|106|||||
The Young Victoria|2009|32|||||
Michael Jackson's This Is It|2009|268|||||
Incendies|2010|16|||||
We Need to Talk About Kevin|2011|11|||||
Abduction|2011|82|||||
Conan the Barbarian|2011|64|s?||||
Mr. Popper's Penguins|2011|187||Jim Carrey|||
Battle: Los Angeles|2011|212|||||Battle,Los Angeles
American Reunion|2012|235|s||||
The Vow|2012|196|||||
Safe House|2012|208|||||
The Tale of the Princess Kaguya|2013|27|a||||
Enemy|2013|4|||||
Nebraska|2013|28|||||
The Counselor|2013|71||Brad Pitt|||
Percy Jackson: Sea of Monsters|2013|201|s||||Percy Jackson,Sea of Monsters
When Marnie Was There|2014|35|a||||
The Witch|2015|41|x||||
Youth|2015|24|||||
Crimson Peak|2015|75|x||||
Pitch Perfect 2|2015|288|s m?||||
Straight Outta Compton|2015|202|m?||||
The Divergent Series: Allegiant|2016|179|s||||Allegiant
Allied|2016|120||Brad Pitt|||
Bad Moms|2016|184|||||
Jigsaw|2017|104|s x||||
T2 Trainspotting|2017|42|s||||
Wind River|2017|45|||||
The Emoji Movie|2017|218|a||||
Red Sparrow|2018|152|||||
Creed II|2018|214|s||||
Hellboy|2019|55|s? h x?||||
Mank|2020|0|||||
The Call of the Wild|2020|111|d?|Harrison Ford|||
The Last Duel|2021|31|d?||||
Key Largo|1948|3|||||
Mogambo|1953|8|||||
Written on the Wind|1956|4|||||
The Big Country|1958|4|||||
Splendor in the Grass|1961|4|||||
Fantastic Voyage|1966|12|||||
Wait Until Dark|1967|18|||||
Take the Money and Run|1969|3|||||
The China Syndrome|1979|52|||||
Being There|1979|30|m?||||
Tess|1979|20|||||
Zelig|1983|12|||||
Frantic|1988|18||Harrison Ford|||
Cocktail|1988|172|d?|Tom Cruise|||
Fried Green Tomatoes|1991|119|||||
Far and Away|1992|138||Tom Cruise|||
Glengarry Glen Ross|1992|11|||||
Malcolm X|1992|73|||||
Junior|1994|108|||||
The Hudsucker Proxy|1994|11|||||
Heavenly Creatures|1994|5|||||
Get Shorty|1995|115|m?||||
Mighty Aphrodite|1995|26|||||
Broken Arrow|1996|150|||||
Breaking the Waves|1996|23|||||
The Devil's Own|1997|141||Harrison Ford,Brad Pitt|||
Pi|1998|5|||||
Celebrity|1998|5||Leonardo DiCaprio|||
Wild Things|1998|67|||||
Battlefield Earth|2000|30|||||
Romeo Must Die|2000|91|||||
Sweet November|2001|66|||||
Monster's Ball|2001|45|||||
Murder by Numbers|2002|57||Sandra Bullock|||
Maid in Manhattan|2002|155|||||
The Hot Chick|2002|55|d?||||
Cellular|2004|58|||||
After the Sunset|2004|63|||||
The Girl Next Door|2004|30|||||
Nanny McPhee|2005|123|||||
Red Eye|2005|96|||||
Transamerica|2005|15|||||
Hide and Seek|2005|127|x||||
Hard Candy|2005|8|||||
The Exorcism of Emily Rose|2005|145|x||||
Alpha Dog|2006|32|||||
88 Minutes|2007|33|||||
Freedom Writers|2007|44|||||
Disturbia|2007|118|||||
Lust, Caution|2007|67|||||
Vantage Point|2008|152|||||
Speed Racer|2008|94|||||
The Pink Panther 2|2009|76|s||||
Winter's Bone|2010|16|||||
The Bounty Hunter|2010|136|||||
Dear John|2010|115|||||
Larry Crowne|2011|72||Tom Hanks,Julia Roberts|||
Monte Carlo|2011|40|||||
Red Riding Hood|2011|98|x||||
Dolphin Tale|2011|96|||||
The Rite|2011|97|x||||
Trouble with the Curve|2012|49|||||
The Host|2013|63|||||
2 Guns|2013|132|||||
Insidious: Chapter 2|2013|162|s x||||Insidious,Chapter 2
The Other Woman|2014|197|||||
If I Stay|2014|79|m?||||
In the Heart of the Sea|2015|94|||||
Trainwreck|2015|141|||||
Nocturnal Animals|2016|32|||||
The Hitman's Bodyguard|2017|183||Samuel L. Jackson|||
Charlie's Angels|2018|73|s||||
Last Christmas|2019|123|||||
El Camino: A Breaking Bad Movie|2019|0|s||||El Camino,A Breaking Bad Movie
Nightmare Alley|2021|40|||||
The Addams Family 2|2021|120|a s x?||||
M3GAN|2022|182|x||||
A Complete Unknown|2024|140|m?||||
Wicked: For Good|2025|541|s m||||Wicked,For Good
Dog Man|2025|146|a s? h?||||
The Angry Birds Movie 3|2026|26|a||||
Arsenic and Old Lace|1944|5|||||
The Bad and the Beautiful|1952|3|||||
The Trouble with Harry|1955|4|||||
One, Two, Three|1961|4|||||
The Fall of the Roman Empire|1964|5|||||
Airport|1970|128|||||
Bananas|1971|12|||||
The Poseidon Adventure|1972|125|||||
Picnic at Hanging Rock|1975|5|||||
Nashville|1975|10|m?||||
Love and Death|1975|20|||||
The Cassandra Crossing|1976|4|||||
American Gigolo|1980|53|||||
Atlantic City|1980|13|||||
Time Bandits|1981|42|||||
The Jewel of the Nile|1985|97|s||||
Kiss of the Spider Woman|1985|17|||||
Pale Rider|1985|41|||||
Big Trouble in Little China|1986|11|||||
Halloween 4: The Return of Michael Myers|1988|17|s x?||||Halloween 4,The Return of Michael Myers
A Nightmare on Elm Street 5: The Dream Child|1989|22|s x||||A Nightmare on Elm Street 5,The Dream Child
Do the Right Thing|1989|37|||Samuel L. Jackson||
Farewell My Concubine|1993|7|||||
RoboCop 3|1993|47|s h?||||
Timecop|1994|102|||||
Strange Days|1995|17|||||
Johnny Mnemonic|1995|52|||||
The Long Kiss Goodnight|1996|90||Samuel L. Jackson|||
Chasing Amy|1997|12|||||
G.I. Jane|1997|98|||||
U.S. Marshals|1998|102|s?||||
Deep Blue Sea|1999|165|x|Samuel L. Jackson|||
Mission to Mars|2000|111|d?||||
U-571|2000|127|||||
Bedazzled|2000|90|||||
Cats & Dogs|2001|201|a?||||
Solaris|2002|30|||||
Sky Captain and the World of Tomorrow|2004|58|||||
The Life Aquatic with Steve Zissou|2004|35|d?||||
The Stepford Wives|2004|103|x?||||
A Very Long Engagement|2004|69|||||
Sky High|2005|86|h d||||
Lady in the Water|2006|73|||||
The Black Dahlia|2006|49|||||
Hannibal Rising|2007|82|s? x||||
Max Payne|2008|86|||||
What Happens in Vegas|2008|219|||||
Dragonball Evolution|2009|56|h?||||
G-Force|2009|293|a? d||||
Blue Valentine|2010|17|m?||||
From Paris with Love|2010|53|||||
Due Date|2010|212|||||
50/50|2011|41|||||
The Grey|2011|81|||||
Water for Elephants|2011|117|||||
The Master|2012|28|||||
To Rome with Love|2012|73|||||
Magic Mike|2012|167|m?||||
Before Midnight|2013|23|s||||
Only Lovers Left Alive|2013|8|x||||
The Bling Ring|2013|20|||||
Carrie|2013|85|x||||
Riddick|2013|98|s||||
Begin Again|2013|85|m?||||
Grown Ups 2|2013|247|s||||
Non-Stop|2014|223|||||
Open Season: Scared Silly|2015|2|a s||||Open Season,Scared Silly
The Longest Ride|2015|63|||||
Bridget Jones's Baby|2016|212|s||||
Money Monster|2016|93||Julia Roberts|||
Atomic Blonde|2017|100|||||
The Circle|2017|46||Tom Hanks|||
Baahubali 2: The Conclusion|2017|254|s||||Baahubali 2,The Conclusion
All the Money in the World|2017|57|||||
Skyscraper|2018|305|||||
Missing Link|2019|27|a||||
Minari|2020|16|||||
Paw Patrol: The Movie|2021|151|a h?||||Paw Patrol,The Movie
Nope|2022|172|x||||
DC League of Super-Pets|2022|208|a h||||
It Was Just an Accident|2025|10|||||
The Thief of Bagdad|1940|13|||||
Now, Voyager|1942|4|||||
Meet Me in St. Louis|1944|7|m||||
A Star Is Born|1954|6|m?||||
The King and I|1956|21|m||||
War and Peace|1956|12|||||
Sayonara|1957|26|||||
Pillow Talk|1959|8|||||
What Ever Happened to Baby Jane?|1962|9|x||||
Topkapi|1964|7|||||
How to Steal a Million|1966|4|||||
Anne of the Thousand Days|1969|6|||||
Zabriskie Point|1970|1|||Harrison Ford||
Westworld|1973|10|||||
The Eiger Sanction|1975|14|||||
Coming Home|1978|33|||||
The Postman Always Rings Twice|1981|44|||||
The French Lieutenant's Woman|1981|27||Meryl Streep|||
Missing|1982|16|||||
Gorillas in the Mist|1988|61|||||
The Prince of Tides|1991|135|||||
Backdraft|1991|152|||||
Little Women|1994|95|||||
Thumbelina|1994|17|a m||||
The Peacemaker|1997|110|||||
Pleasantville|1998|50|||||
The Legend of 1900|1998|4|m?||||
The Hurricane|1999|74|||||
Man on the Moon|1999|47|m?|Jim Carrey|||
Thirteen Days|2000|67|||||
Men of Honor|2000|82|||||
Hollow Man|2000|190|x||||
Autumn in New York|2000|91|||||
The Wedding Planner|2001|95|||||
Serendipity|2001|78|||||
Bowling for Columbine|2002|58|||||
The Powerpuff Girls Movie|2002|16|a s? h||||
Seabiscuit|2003|148|||||
Cheaper by the Dozen|2003|190|||||
Along Came Polly|2004|178|||||
White Chicks|2004|113|||||
Scooby-Doo 2: Monsters Unleashed|2004|181|a? s x?||||Scooby-Doo 2,Monsters Unleashed
Coach Carter|2005|77||Samuel L. Jackson|||
The Legend of Zorro|2005|142|||||
Jarhead|2005|97|||||
16 Blocks|2006|66|||||
Basic Instinct 2|2006|39|s||||
The Pink Panther|2006|164|s?||||
Talladega Nights: The Ballad of Ricky Bobby|2006|163|||||Talladega Nights,The Ballad of Ricky Bobby
The Last Legion|2007|26|||||
Next|2007|78|x?||||
My Blueberry Nights|2007|22|||||
Defiance|2008|51|||||
Definitely, Maybe|2008|56|||||
A Single Man|2009|25|||||
The Imaginarium of Doctor Parnassus|2009|64|||||
Diary of a Wimpy Kid|2010|76|||||
Beginners|2010|14|||||
The Switch|2010|50|||||
Date Night|2010|152|||||
Albert Nobbs|2011|8|||||
I Am Number Four|2011|150|h? d?||||
The Rum Diary|2011|30|||||
Drive Angry|2011|41|x?||||
Killing Them Softly|2012|38||Brad Pitt|||
This Means War|2012|156|||||
Pompeii|2014|118|||||
3 Days to Kill|2014|53|||||
Blended|2014|128|||||
Horrible Bosses 2|2014|108|s||||
Mechanic: Resurrection|2016|126|s||||Mechanic,Resurrection
Captain Fantastic|2016|23|||||
The Lost City of Z|2016|19|||||
Café Society|2016|44|||||
Collateral Beauty|2016|88||Will Smith|||
The Dark Tower|2017|113|x||||
Vice|2018|76|m?||||
Instant Family|2018|121|||||
Duck Duck Goose|2018|20|a||||
The Curse of La Llorona|2019|123|s? x||||
Five Feet Apart|2019|93|||||
Bombshell|2019|61|||||
Last Night in Soho|2021|23|x||||
Meg 2: The Trench|2023|399|s x||||Meg 2,The Trench
Red One|2024|186|||||
Wuthering Heights|2026|242|||||
Hud|1963|10|||||
The Great Race|1965|25|||||
Paper Moon|1973|31|||||
The Sugarland Express|1974|12||||Steven Spielberg|
Marathon Man|1976|28|||||
Pete's Dragon|1977|38|a? d m||||
Dawn of the Dead|1978|66|s x||||
Heaven's Gate|1980|4|||||
The Fog|1980|21|x||||
Jaws 3-D|1983|88|s x||||
Splash|1984|70|d?|Tom Hanks|||
Ladyhawke|1985|18|||||
Heartbreak Ridge|1986|122|||||
The Adventures of Baron Munchausen|1988|8|||Robin Williams||
The Naked Gun 2½: The Smell of Fear|1991|192|s||||The Naked Gun 2½,The Smell of Fear
The Player|1992|29|m?||Julia Roberts||
Patriot Games|1992|178|s|Harrison Ford,Samuel L. Jackson|||
Clear and Present Danger|1994|216|s|Harrison Ford|||
The Flintstones|1994|342|||||
The City of Lost Children|1995|11|||||
Halloween: The Curse of Michael Myers|1995|15|s x?||||Halloween,The Curse of Michael Myers
Escape from L.A.|1996|42|s||||
Matilda|1996|47|||||
Bound|1996|7|||||
The Birdcage|1996|185||Robin Williams|||
Dil Se..|1998|3|||||
Big Momma's House|2000|174|||||
Blow|2001|83|||||
Final Fantasy: The Spirits Within|2001|85|a||||Final Fantasy,The Spirits Within
Jay and Silent Bob Strike Back|2001|34|||||
25th Hour|2002|24|d?||||
Queen of the Damned|2002|45|s x||||
Runaway Jury|2003|80|||||
Dodgeball: A True Underdog Story|2004|168|||||Dodgeball,A True Underdog Story
Hitman|2007|101|||||
Fracture|2007|92|||||
Halloween|2007|80|x||||
Broken Embraces|2009|37|||||
The Human Centipede (First Sequence)|2009|0|x||||
It's Complicated|2009|219||Meryl Streep|||
Biutiful|2010|25|||||
Alpha and Omega|2010|50|a||||
Life as We Know It|2010|106|||||
From Up on Poppy Hill|2011|62|a||||
Zookeeper|2011|170|||||
The Green Hornet|2011|229|h||||
Iron Sky|2012|10|||||
Movie 43|2013|32|||||
Oculus|2013|44|x||||
The Call|2013|68|||||
Seventh Son|2014|114|||||
Annie|2014|140|m||||
Unbroken|2014|163|||||
The Book of Life|2014|100|a m||||
Mr. Holmes|2015|29|||||
Burnt|2015|37|||||
Daddy's Home|2015|243|||||
Alpha|2018|100|||||
A Shaun the Sheep Movie: Farmageddon|2019|43|a||||A Shaun the Sheep Movie,Farmageddon
The Lighthouse|2019|18|x||||
Halloween Kills|2021|133|s x||||
A Man Called Otto|2022|113||Tom Hanks|||
Tár|2022|29|||||
Smile|2022|217|x||||
Ne Zha 2|2025|2267|a s||||
Marty Supreme|2025|192|m?||||
Captains Courageous|1937|3|||||
Seven Brides for Seven Brothers|1954|9|m||||
Bad Day at Black Rock|1955|4|||||
Suddenly, Last Summer|1959|9|x||||
The Professionals|1966|20|||||
The Night of the Generals|1967|2|||||
Hello, Dolly!|1969|33|m||||
Mackenna's Gold|1969|41|||||
Ryan's Daughter|1970|31|||||
Fiddler on the Roof|1971|83|m||||
The Last House on the Left|1972|2|x||||
The Goodbye Girl|1977|102|m?||||
Flashdance|1983|202|m?||||
Legend|1985|32||Tom Cruise|||
The Karate Kid Part II|1986|130|s||||
Casualties of War|1989|19|||||
Bugsy|1991|49|||||
The Doors|1991|34|m?||||
Child's Play 3|1991|20|s x||||
Howards End|1992|32|||||
Free Willy|1993|154|||||
The River Wild|1994|94||Meryl Streep|||
Richie Rich|1994|76|||||
In the Mouth of Madness|1994|9|x||||
Striptease|1996|113|||||
Deconstructing Harry|1997|11||Robin Williams|||
The Rainmaker|1997|46|||||
The Horse Whisperer|1998|187|d?||||
The Whole Nine Yards|2000|106|||||
The Mexican|2001|148||Julia Roberts,Brad Pitt|||
Original Sin|2001|35|||||
Sweet Home Alabama|2002|181|d?||||
About a Boy|2002|130|m?||||
Tears of the Sun|2003|86|||||
Legally Blonde 2: Red, White & Blonde|2003|125|s||||Legally Blonde 2,Red White & Blonde
Intolerable Cruelty|2003|121|||||
What a Girl Wants|2003|51|||||
The Ladykillers|2004|77|d?|Tom Hanks|||
Pinocchio 3000|2004|1|a||||
The Jacket|2005|21|x?||||
Kiss Kiss Bang Bang|2005|16|||||
The Descent|2005|57|x?||||
The New World|2005|49|||||
Stranger than Fiction|2006|54|||||
Paris, je t'aime|2006|18|||||
World Trade Center|2006|164|||||
Little Children|2006|15|||||
Across the Universe|2007|30|m||||
Lions for Lambs|2007|65||Tom Cruise,Meryl Streep|||
Good Luck Chuck|2007|60|||||
I'm Not There|2007|12|m?||||
Step Up 2: The Streets|2008|151|s d? m?||||Step Up 2,The Streets
The Duchess|2008|43|||||
Surrogates|2009|122|d?||||
Where the Wild Things Are|2009|100|||||
Brothers|2009|44|||||
The Next Three Days|2010|68|||||
One Day|2011|59|||||
Margin Call|2011|20|||||
Hall Pass|2011|83|||||
The Lucky One|2012|99|||||
The Butler|2013|177||Robin Williams|||
Khumba|2013|28|a||||
Dumb and Dumber To|2014|170|s|Jim Carrey|||
It Follows|2014|23|x||||
45 Years|2015|14|||||
Trumbo|2015|13|||||
Dirty Grandpa|2016|105|||||
Zoolander 2|2016|57|s||||
The Neon Demon|2016|4|x||||
Okja|2017|2|||||
The Snowman|2017|43|||||
Victoria & Abdul|2017|68|||||
Downton Abbey|2019|195|s||||
Midway|2019|127|||||
The Witches|2020|29|x?||||
The Trial of the Chicago 7|2020|0|||||
King Richard|2021|39||Will Smith|||
Transformers: Rise of the Beasts|2023|442|s||||Rise of the Beasts
Winnie-the-Pooh: Blood and Honey|2023|8|x||||Winnie-the-Pooh,Blood and Honey
The Nun II|2023|270|s x||||
Saw X|2023|125|s? x||||
Bad Boys: Ride or Die|2024|405|s|Will Smith|||Bad Boys,Ride or Die
Civil War|2024|127|||||
The Lord of the Rings: The War of the Rohirrim|2024|21|a s?||||The War of the Rohirrim
Tron: Ares|2025|142|s d||||
The Caine Mutiny|1954|22|||||
Dracula|1958|4|s? x||||
Where Eagles Dare|1968|21|||||
THX 1138|1971|2|||||
Conquest of the Planet of the Apes|1972|10|s||||
Death Wish|1974|30|||||
Earthquake|1974|167|||||
Murder by Death|1976|32|||||
Suspiria|1977|2|x||||
The Secret of NIMH|1982|15|a||||
Halloween III: Season of the Witch|1982|14|s x||||Halloween III,Season of the Witch
Videodrome|1983|2|x||||
2010: The Year We Make Contact|1984|40|s||||2010,The Year We Make Contact
Flight of the Navigator|1986|19|d||||
The Accidental Tourist|1988|33|||||
Dead Calm|1989|10|||||
Night on Earth|1991|2|||||
Wayne's World|1992|183|||||
Rob Roy|1995|59|||||
Speed 2: Cruise Control|1997|164|s|Sandra Bullock|||Speed 2,Cruise Control
Rushmore|1998|18|d?||||
The Negotiator|1998|88||Samuel L. Jackson|||
October Sky|1999|35|||||
Shadow of the Vampire|2000|11|x||||
The Family Man|2000|125|||||
What Lies Beneath|2000|291|x|Harrison Ford|||
Ghost World|2001|8|||||
Iris|2001|16|||||
Kate & Leopold|2001|76|||||
Halloween: Resurrection|2002|38|s x?||||Resurrection
Stuart Little 2|2002|170|a? s||||
Crossroads|2002|62|||||
Austin Powers in Goldmember|2002|297|s||Tom Cruise||
Matchstick Men|2003|66|||||
The Triplets of Belleville|2003|15|a||||
The Core|2003|74|||||
Spy Kids 3-D: Game Over|2003|197|s||||Spy Kids 3-D,Game Over
Something's Gotta Give|2003|267|m?||||
Elektra|2005|57|s h||||
Æon Flux|2005|52|h?||||
Underworld: Evolution|2006|113|s x?||||Evolution
Inland Empire|2006|4|x||||
Krrish|2006|18|s h m?||||
Bandidas|2006|18|||||
Dead Silence|2007|22|x||||
The Number 23|2007|78||Jim Carrey|||
Stargate: The Ark of Truth|2008|12|s||||Stargate,The Ark of Truth
Babylon A.D.|2008|72|||||
Welcome to the Sticks|2008|245|||||
Jonah Hex|2010|11|h?||||
You Will Meet a Tall Dark Stranger|2010|36|||||
Yogi Bear|2010|204|a?||||
The Thing|2011|32|s? x?||||
Lawless|2012|54|||||
Evil Dead|2013|98|s? x||||
The Giver|2014|67||Meryl Streep|||
Neighbors|2014|271|||||
Mortdecai|2015|47|||||
Taken 3|2014|326|s||||
A Man Called Ove|2015|29|||||
The Handmaiden|2016|39|||||
Florence Foster Jenkins|2016|56|m?|Meryl Streep|||
Pete's Dragon|2016|144|a? d||||
13 Hours: The Secret Soldiers of Benghazi|2016|69|||||13 Hours,The Secret Soldiers of Benghazi
Battle of the Sexes|2017|19|||||
Molly's Game|2017|59|||||
Fifty Shades Darker|2017|381|s||||
Teen Titans Go! To the Movies|2018|52|a h m?||||
Pacific Rim Uprising|2018|291|s||||
Game Night|2018|123|||||
Halloween|2018|265|s x||||
Fifty Shades Freed|2018|372|s||||
The Platform|2019|1|x||||
Cats|2019|78|m||||
Doctor Sleep|2019|72|s x||||
Demon Slayer: Kimetsu no Yaiba – The Movie: Mugen Train|2020|513|a||||Demon Slayer,Kimetsu no Yaiba – The Movie: Mugen Train
The French Dispatch|2021|46|||||
Fall|2022|22|||||
Dungeons & Dragons: Honor Among Thieves|2023|208|s?||||Dungeons & Dragons,Honor Among Thieves
Don't Worry Darling|2022|88|||||
A Haunting in Venice|2023|122|s d? x?||||
28 Years Later: The Bone Temple|2026|58|s x||||28 Years Later,The Bone Temple
Goodbye, Mr. Chips|1939|3|||||
Sergeant York|1941|8|||||
Adam's Rib|1949|4|||||
Imitation of Life|1959|6|||||
The Alamo|1960|8|||||
The Children's Hour|1961|3|||||
Ship of Fools|1965|4|||||
One Million Years B.C.|1966|8|||||
El Dorado|1966|6|||||
The Damned|1969|1|||||
The Italian Job|1969|9|||||
Straw Dogs|1971|8|||||
Klute|1971|12|||||
The Last Detail|1973|10|||||
Hair|1979|38|m||||
The Dead Zone|1983|21|x||||
Fright Night|1985|25|x||||
Police Academy 2: Their First Assignment|1985|115|s||||Police Academy 2,Their First Assignment
The Texas Chainsaw Massacre 2|1986|8|s x?||||
The Delta Force|1986|18|||||
An American Tail|1986|84|a m||||
Radio Days|1987|15|||||
Jaws: The Revenge|1987|52|s x||||Jaws,The Revenge
Dead Ringers|1988|14|x||||
The Last Boy Scout|1991|114|||||
Dazed and Confused|1993|8|||||
Dave|1993|92|||||
The Santa Clause|1994|190|d||||
Wes Craven's New Nightmare|1994|20|s x||||
Mary Shelley's Frankenstein|1994|112|x||||
The American President|1995|108|||||
Showgirls|1995|38|m?||||
Anna Karenina|1997|2|||||
Conspiracy Theory|1997|137||Julia Roberts|||
Brother|1997|1|||||
A Perfect Murder|1998|128|||||
Six Days, Seven Nights|1998|165|d?|Harrison Ford|||
The Boondock Saints|1999|0|||||
Jeepers Creepers|2001|59|x||||
Shallow Hal|2001|141|||||
Not Another Teen Movie|2001|66|||||
Blood Work|2002|32|||||
Elephant|2003|10|||||
The Haunted Mansion|2003|182|d x?||||
XXX: State of the Union|2005|71|s||Samuel L. Jackson||State of the Union
Herbie: Fully Loaded|2005|144|s d||||Herbie,Fully Loaded
Green Street|2005|4|||||
Cheaper by the Dozen 2|2005|135|s||||
Failure to Launch|2006|130|||||
Just My Luck|2006|38|m?||||
Tristan & Isolde|2006|28|||||
American Pie Presents: The Naked Mile|2006|28|s||||American Pie Presents,The Naked Mile
Miami Vice|2006|164|||||
Shoot 'Em Up|2007|27|||||
I Now Pronounce You Chuck & Larry|2007|187|||||
Georgia Rule|2007|25|||||
TMNT|2007|96|a h?||||
The House Bunny|2008|70|||||
Superhero Movie|2008|73|h?||||
All About Steve|2009|40||Sandra Bullock|||
Halloween II|2009|39|s x||||
Dorian Gray|2009|23|x||||
Let Me In|2010|27|x||||
How Do You Know|2010|49|||||
Paul|2011|98|||||
Man on a Ledge|2012|48|||||
Chronicle|2012|127|h?||||
Kill Your Darlings|2013|2|||||
Lone Survivor|2013|155|||||
Under the Skin|2013|9|x||||
Grace of Monaco|2014|28|||||
Aloha|2015|26|||||
Timbuktu|2014|7|||||
The Boy Next Door|2015|53|x||||
Irrational Man|2015|29|||||
Insidious: Chapter 3|2015|120|x||||Chapter 3
The Visit|2015|98|x||||
A Monster Calls|2016|47|||||
Going in Style|2017|85|||||
The Beguiled|2017|28|||||
Beautiful Boy|2018|32|||||
The House with a Clock in Its Walls|2018|132|x?||||
Next Gen|2018|2|a||||
Gemini Man|2019|174||Will Smith|||
A Quiet Place Part II|2020|298|s x||||
Red Notice|2021|2|||||
Peter Rabbit 2: The Runaway|2021|157|a? s||||Peter Rabbit 2,The Runaway
Vivo|2021|1|a m||||
Spirit Untamed|2021|43|a s?||||
The Menu|2022|80|x?||||
No Hard Feelings|2023|87|||||
Trolls Band Together|2023|210|a s m||||
Argylle|2024|96||Samuel L. Jackson|||
Challengers|2024|96|||||
The Fall Guy|2024|181|||||
Wake Up Dead Man|2025|2|s||||
Predator: Badlands|2025|185|s d?||||Predator,Badlands
Mortal Kombat II|2026|130|s||||
Digger|2026|51||Tom Cruise|||
Julius Caesar|1953|4|||||
Two Mules for Sister Sara|1970|5|||||
Beneath the Planet of the Apes|1970|19|s||||
Battle for the Planet of the Apes|1973|9|s||||
High Plains Drifter|1973|16|||||
Capricorn One|1977|12|||||
Flash Gordon|1980|27|h?||||
Dressed to Kill|1980|32|x||||
Firefox|1982|71|||||
Footloose|1984|80|m?||||
Short Circuit|1986|41|||||
Howard the Duck|1986|38|h? d?||||
The Money Pit|1986|55||Tom Hanks|||
No Way Out|1987|36|||||
Above the Law|1988|19|||||
Dirty Rotten Scoundrels|1988|42|||||
Halloween 5: The Revenge of Michael Myers|1989|12|s x?||||Halloween 5,The Revenge of Michael Myers
Kickboxer|1989|50|||||
The Bonfire of the Vanities|1990|16||Tom Hanks|||
Hudson Hawk|1991|97|||||
Passenger 57|1992|66|||||
Batman: Mask of the Phantasm|1993|6|a s h||||Batman,Mask of the Phantasm
Alive|1993|82|d?||||
First Knight|1995|128|||||
The Frighteners|1996|29|x?||||
The Nutty Professor|1996|274|||||
Cop Land|1997|64|||||
Kiss the Girls|1997|100|||||
Out of Sight|1998|78|||Samuel L. Jackson||
8mm|1999|97|||||
Ghost Dog: The Way of the Samurai|1999|9|||||Ghost Dog,The Way of the Samurai
Audition|1999|0|x||||
She's All That|1999|103|||||
The 6th Day|2000|96|||||
The Man Without a Past|2002|10|||||
Russian Ark|2002|9|||||
Collateral Damage|2002|78|||||
Duplex|2003|19|||||
Broken Flowers|2005|47|||||
Thank You for Smoking|2005|39|||||
Fun with Dick and Jane|2005|205||Jim Carrey|||
The Eye|2008|58|x||||
Mirrors|2008|78|x||||
Crank: High Voltage|2009|35|s||||Crank,High Voltage
Nine|2009|54|m||||
Dabangg|2010|47|||||
Edge of Darkness|2010|81|||||
Legend of the Guardians: The Owls of Ga'Hoole|2010|140|a||||Legend of the Guardians,The Owls of Ga'Hoole
Jack and Jill|2011|150|||||
Seven Psychopaths|2012|33|||||
Asterix and Obelix: God Save Britannia|2012|61|s||||Asterix and Obelix,God Save Britannia
Rust and Bone|2012|26|||||
Silent Hill: Revelation|2012|56|x||||Silent Hill,Revelation
Mud|2012|33|||||
Wolf Children|2012|55|a||||
The World's End|2013|46|x?||||
I'm So Excited!|2013|21|||||
Hardcore Henry|2015|17|||||
Battle for Sevastopol|2015|8|||||
Look Who's Back|2015|27|||||
Magic Mike XXL|2015|118|s m?||||
Capture the Flag|2015|25|a||||
Triple 9|2016|26|||||
Sherlock Gnomes|2018|98|a s m?||||
Truth or Dare|2018|95|x||||
The Equalizer 2|2018|190|s||||
The Mule|2018|175|||||
Uncut Gems|2019|50|||||
Wonder Park|2019|124|a||||
Escape Room|2019|156|x||||
The Worst Person in the World|2021|13|||||
Resident Evil: Welcome to Raccoon City|2021|42|s? x?||||Welcome to Raccoon City
Drive My Car|2021|15|||||
Aftersun|2022|10|||||
The 355|2022|28|||||
The Northman|2022|73|||||
Sound of Freedom|2023|251|||||
The Mandalorian and Grogu|2026|346|d?||||
Scream 7|2026|214|s x||||
Fort Apache|1948|3|||||
Twelve O'Clock High|1949|3|||||
Father of the Bride|1950|6|||||
Ivanhoe|1952|10|||||
The Robe|1953|36|||||
Stalag 17|1953|10|||||
Love Is a Many-Splendored Thing|1955|4|||||
We're No Angels|1955|3|||||
Anastasia|1956|4|||||
The Prince and the Showgirl|1957|4|||||
Separate Tables|1958|3|||||
The 7th Voyage of Sinbad|1958|29|||||
Elmer Gantry|1960|5|||||
A Shot in the Dark|1964|12|s||||
Cat Ballou|1965|21|m?||||
What's New Pussycat?|1965|19|||||
The Sand Pebbles|1966|30|||||
Two for the Road|1967|12|||||
Avanti!|1972|2|m?||||
Scarecrow|1973|4|||||
The Return of the Pink Panther|1975|75|s||||
Logan's Run|1976|25|||||
Victor/Victoria|1982|28|m||||
Risky Business|1983|64||Tom Cruise|||
Three Amigos|1986|39|||||
Salvador|1986|2|||||
Throw Momma from the Train|1987|58|||||
City Slickers|1991|179|||||
The House of the Spirits|1993|61||Meryl Streep|||
Benny & Joon|1993|30|||||
Hot Shots! Part Deux|1993|134|s||||
The Next Karate Kid|1994|16|s||||
Quiz Show|1994|52|||||
Copycat|1995|79|x||||
Money Train|1995|77|||||
Dracula: Dead and Loving It|1995|11|x?||||Dracula,Dead and Loving It
Vampire in Brooklyn|1995|35|x?||||
Secrets & Lies|1996|42|||||
George of the Jungle|1997|174|d||||
Affliction|1997|6|||||
Sliding Doors|1998|67|||||
Rounders|1998|23|||||
Payback|1999|162|||||
The Thomas Crown Affair|1999|125|||||
Three Kings|1999|108|||||
Remember the Titans|2000|137|d||||
Frequency|2000|68|||||
The Curse of the Jade Scorpion|2001|19|||||
America's Sweethearts|2001|138||Julia Roberts|||
The One|2001|80|h?||||
Identity|2003|90|x||||
Shall We Dance?|2004|170|m?||||
Jersey Girl|2004|36|||Will Smith||
Taking Lives|2004|65|||||
Sahara|2005|119|||||
Four Brothers|2005|92|||||
John Tucker Must Die|2006|69|||||
Sicko|2007|36|||||
Music and Lyrics|2007|146|m?||||
Four Christmases|2008|164|||||
Pineapple Express|2008|102|||||
Meet the Spartans|2008|85|||||
Meet Dave|2008|51|||||
Adventureland|2009|17|||||
Buried|2010|21|||||
Hereafter|2010|107|||||
Rabbit Hole|2010|6|||||
The Three Musketeers|2011|132|||||
Tower Heist|2011|153|||||
On the Road|2012|9|||||
Savages|2012|83|||||
Side Effects|2013|67|||||
Scary Movie 5|2013|78|s x?||||
The Big Wedding|2013|46||Robin Williams|||
My Little Pony: Equestria Girls|2013|0|a s? m||||Equestria Girls
Companion|2025|37|x||||
Let's Be Cops|2014|138|||||
Wild Card|2015|7|||||
Queen of the Desert|2015|2|||||
Beasts of No Nation|2015|0|||||
Anomalisa|2015|6|a||||
Downsizing|2017|55|||||
Insidious: The Last Key|2018|173|s? x||||The Last Key
Can You Ever Forgive Me?|2018|12|||||
News of the World|2020|13||Tom Hanks|||
365 Days|2020|10|||||
Spiral|2021|41|s x|Samuel L. Jackson|||
The Little Things|2021|31|||||
The Gray Man|2022|0|||||
Amsterdam|2022|31|d?||||
Cocaine Bear|2023|90|x?||||
Evil Dead Rise|2023|147|x||||
Maestro|2023|1|||||
Ruby Gillman, Teenage Kraken|2023|46|a||||
Kinds of Kindness|2024|16|||||
A Real Pain|2024|25|||||
Now You See Me: Now You Don't|2025|247|s||||Now You See Me,Now You Don't
Final Destination Bloodlines|2025|318|x||||
The Housemaid|2025|401|||||
Moana|2026|324|d m||||
The Hunger Games: Sunrise on the Reaping|2026|600|s?||||Sunrise on the Reaping
The Snows of Kilimanjaro|1952|10|||||
The Spy Who Came In from the Cold|1965|8|||||
The Russians Are Coming the Russians Are Coming|1966|22|m?||||
Escape from the Planet of the Apes|1971|12|s||||
Popeye|1980|60|d m|Robin Williams|||
Clash of the Titans|1981|70|||||
National Lampoon's Vacation|1983|61|||||
Missing in Action|1984|23|||||
Stranger Than Paradise|1984|2|||||
Runaway Train|1985|8|||||
Broadcast News|1987|67|||||
Lionheart|1990|24|||||
Short Cuts|1993|6|||||
Street Fighter|1994|99|||||
Michael Collins|1996|33||Julia Roberts|||
Kundun|1997|6|d?||||
Small Soldiers|1998|88|||||
Snake Eyes|1998|104|d?||||
Bride of Chucky|1998|51|s x?||||
My Neighbors the Yamadas|1999|12|a||||
Analyze That|2002|55|s||||
Ned Kelly|2003|7|||||
Tokyo Godfathers|2003|1|a||||
Ghost in the Shell 2: Innocence|2004|10|a s||||Ghost in the Shell 2,Innocence
Team America: World Police|2004|51|||||Team America,World Police
The Host|2006|103|x?||||
Scoop|2006|39|||||
Curious George|2006|71|a||||
Eight Below|2006|120|d||||
Elite Squad|2007|14|||||
The Tale of Despereaux|2008|90|a||||
The X-Files: I Want to Believe|2008|68|s x?||||The X-Files,I Want to Believe
Splice|2009|27|x||||
Race to Witch Mountain|2009|106|d||||
Chloe|2009|14|||||
Crazy Heart|2009|47|m||||
The Taking of Pelham 123|2009|150|||||
Centurion|2010|8|||||
Gulliver's Travels|2010|237|||||
Colombiana|2011|64|||||
Bullet to the Head|2012|23|||||
Locke|2013|5|||||
42|2013|98||Harrison Ford|||
Song of the Sea|2014|9|a||||
The Nut Job|2014|122|a||||
No Escape|2015|54|||||
Lights Out|2016|149|x||||
Logan Lucky|2017|48|||||
Suspiria|2018|8|m? x||||
Early Man|2018|55|a||||
A Simple Favor|2018|98|||||
Palm Springs|2020|2|||||
Monster Hunter|2020|48|||||
The Killer|2023|0|||||
Heretic|2024|60|x||||
Trap|2024|84|m?||||
Ghostbusters: Frozen Empire|2024|202|s h? x||||Frozen Empire
The Naked Gun|2025|102|s||||
The Conjuring: Last Rites|2025|499|s x||||Last Rites
The Pride of the Yankees|1942|4|||||
The Yearling|1946|8|||||
Dark Passage|1947|3|||||
Abbott and Costello Meet Frankenstein|1948|3|s x?||||
The Snake Pit|1948|10|||||
Moulin Rouge|1952|9|||||
The Country Girl|1954|6|m?||||
Ocean's 11|1960|6|||||
Pocketful of Miracles|1961|5|m?||||
Lilies of the Field|1963|3|||||
Irma la Douce|1963|25|m?||||
Those Magnificent Men in Their Flying Machines|1965|31|||||
Help!|1965|12|m||||
The Greatest Story Ever Told|1965|16|||||
Yellow Submarine|1968|9|a m||||
Nicholas and Alexandra|1971|7|||||
Shaft|1971|13|||||
The Three Musketeers|1973|10|m?||||
The Great Gatsby|1974|26|||||
Lenny|1974|12|||||
The Eagle Has Landed|1976|80|||||
Cross of Iron|1977|2|||||
Heaven Can Wait|1978|99|m?||||
Breaking Away|1979|20|m?||||
Norma Rae|1979|22|||||
Caddyshack|1980|60|||||
Arthur|1981|96|m?||||
The Dark Crystal|1982|45|||||
Fast Times at Ridgemont High|1982|27|||||
Merry Christmas, Mr. Lawrence|1983|2|||||
Cujo|1983|21|x||||
Broadway Danny Rose|1984|11|||||
Cocoon|1985|85|||||
Raw Deal|1986|16|||||
Police Academy 3: Back in Training|1986|108|s||||Police Academy 3,Back in Training
Manhunter|1986|9|x||||
Cry Freedom|1987|52|||||
Police Academy 4: Citizens on Patrol|1987|77|s||||Police Academy 4,Citizens on Patrol
The Unbearable Lightness of Being|1988|10|||||
Mystic Pizza|1988|14||Julia Roberts|||
Lock Up|1989|22|||||
Always|1989|74||||Steven Spielberg|
The Punisher|1989|30|h?||||
The War of the Roses|1989|160|||||
The Karate Kid Part III|1989|39|s||||
Flatliners|1990|62|x|Julia Roberts|||
The Witches|1990|15|x?||||
Boyz n the Hood|1991|58|||||
My Girl|1991|122|||||
A River Runs Through It|1992|66||Brad Pitt|||
The Lover|1992|34|||||
Candyman|1992|26|x||||
The Return of the Texas Chainsaw Massacre|1995|0|s x?||||
Prêt-à-Porter|1994|47||Julia Roberts|||
Dangerous Minds|1995|180|||||
Cutthroat Island|1995|16|||||
The Ghost and the Darkness|1996|75|||||
The First Wives Club|1996|181|||||
The Faculty|1998|63|x||||
The Siege|1998|117|||||
Double Jeopardy|1999|178|||||
Never Been Kissed|1999|85|||||
Road Trip|2000|120|||||
The Legend of Bagger Vance|2000|40||Will Smith|||
In the Bedroom|2001|45|||||
Along Came a Spider|2001|105|s||||
Captain Corelli's Mandolin|2001|62|||||
Far from Heaven|2002|29|||||
High Crimes|2002|64|||||
Paycheck|2003|117|||||
The Recruit|2003|101|d?||||
Thirteen|2003|10|||||
Monster-in-Law|2005|155|||||
The Skeleton Key|2005|94|x||||
The Longest Yard|2005|192|||||
The Pacifier|2005|199|d||||
Manderlay|2005|1|||||
You, Me and Dupree|2006|131|||||
Smokin' Aces|2006|57|||||
Valley of the Wolves: Iraq|2006|28|||||Valley of the Wolves
Fearless|2006|68|||||
Big Momma's House 2|2006|142|s||||
Once|2007|23|m?||||
In the Valley of Elah|2007|30|||||
Rendition|2007|27||Meryl Streep|||
The Kingdom|2007|87|||||
Cassandra's Dream|2007|23|||||
Never Back Down|2008|42|||||
Resident Evil: Degeneration|2008|0|a s? x?||||Degeneration
Made of Honor|2008|106|||||
Street Kings|2008|66|||||
Rachel Getting Married|2008|18|||||
Pandorum|2009|21|x?||||
Did You Hear About the Morgans?|2009|85|||||
My Sister's Keeper|2009|93|||||
The Time Traveler's Wife|2009|101|||||
I Love You Phillip Morris|2009|21||Jim Carrey|||
The Spy Next Door|2010|45|||||
Never Let Me Go|2010|10|||||
Paranormal Activity 2|2010|178|s? x||||
Ip Man 2|2010|50|||||
Haywire|2011|34|||||
Fright Night|2011|41|d? x?||||
Jane Eyre|2011|41|||||
Anonymous|2011|15|||||
Justin Bieber: Never Say Never|2011|99|m?||||Justin Bieber,Never Say Never
The Art of Getting By|2011|2|||||
Wanderlust|2012|24|||||
The Best Offer|2013|21|||||
Safe Haven|2013|98|||||
Grudge Match|2013|45|||||
Identity Thief|2013|175|||||
Anchorman 2: The Legend Continues|2013|174|s||Will Smith,Harrison Ford,Jim Carrey||Anchorman 2,The Legend Continues
The Past|2013|11|||||
Brick Mansions|2014|73|||||
Sex Tape|2014|126|||||
The Hundred-Foot Journey|2014|94|d?||||
Blackhat|2015|20|||||
War Dogs|2016|86|||||
A Cure for Wellness|2016|27|x||||
The Purge: Election Year|2016|119|s x?||||Election Year
Neighbors 2: Sorority Rising|2016|108|s||||Neighbors 2,Sorority Rising
American Made|2017|135||Tom Cruise|||
Pitch Perfect 3|2017|185|s m?||||
God's Own Country|2017|3|||||
A Wrinkle in Time|2018|133|d||||
Sicario: Day of the Soldado|2018|76|s||||Sicario,Day of the Soldado
Hotel Mumbai|2018|21|||||
Goosebumps 2: Haunted Halloween|2018|93|x?||||Goosebumps 2,Haunted Halloween
UglyDolls|2019|32|a m||||
Licorice Pizza|2021|33|||||
Saltburn|2023|21|||||
American Fiction|2023|23|||||
Bob Marley: One Love|2024|181|m?||||Bob Marley,One Love
Wallace & Gromit: Vengeance Most Fowl|2024|0|a s||||Vengeance Most Fowl
M3GAN 2.0|2025|39|s||||
The Bad Guys 2|2025|240|a s||||
Masters of the Universe|2026|114|s? h?||||
The End of Oak Street|2026|122|||||
You Can See Everything|2026|140|||||
The Cat in the Hat|2026|95|a s?||||
King Solomon's Mines|1950|15|||||
House of Wax|1953|24|x||||
Blackboard Jungle|1955|8|||||
Battle of Britain|1969|13|||||
Borsalino|1970|35|||||
Pink Flamingos|1972|2|x||||
The Golden Voyage of Sinbad|1973|11|||||
The Night Porter|1974|1|||||
The Front Page|1974|15|||||
The Muppet Movie|1979|77|m||||
Gallipoli|1981|12|||||
The Big Chill|1983|56|||||
Top Secret!|1984|20|m?||||
Day of the Dead|1985|34|s x?||||
Friday the 13th Part VI: Jason Lives|1986|20|s x||||Friday the 13th Part VI,Jason Lives
Maurice|1987|3|||||
Over the Top|1987|16|||||
Heathers|1988|1|||||
Crocodile Dundee II|1988|240|s||||
National Lampoon's Christmas Vacation|1989|79|s||||
Weekend at Bernie's|1989|30|||||
Look Who's Talking|1989|297|||||
King of New York|1990|3|||||
Tremors|1990|17|x?||||
Naked Lunch|1991|3|||||
Rock-a-Doodle|1991|12|a m||||
To Die For|1995|41|m?||||
Under Siege 2: Dark Territory|1995|104|s||||Under Siege 2,Dark Territory
Executive Decision|1996|122|||||
Wilde|1997|2|||||
Perfect Blue|1997|3|a m? x?||||
Mouse Hunt|1997|125|||||
Babe: Pig in the City|1998|69|s||||Babe,Pig in the City
Eternity and a Day|1998|0|||||
Patch Adams|1998|202||Robin Williams|||
Dr. Dolittle|1998|294|||||
Office Space|1999|12|||||
Angela's Ashes|1999|37|||||
Bringing Out the Dead|1999|17|d? x||||
Vertical Limit|2000|216|||||
My Sassy Girl|2001|36|||||
Dog Soldiers|2002|4|x?||||
Windtalkers|2002|77|||||
Reign of Fire|2002|82|d?||||
Confessions of a Teenage Drama Queen|2004|33|d m?||||
Night Watch|2004|50|x||||
The Hills Have Eyes|2006|70|x||||
The Break-Up|2006|206|||||
12|2007|8|||||
Lars and the Real Girl|2007|11|||||
W.|2008|28|||||
Stargate: Continuum|2008|9|s||||Continuum
Tinker Bell|2008|9|a||||
Zack and Miri Make a Porno|2008|43|||||
Untraceable|2008|53|x||||
Bedtime Stories|2008|213|d||||
Whatever Works|2009|35|||||
The Way Back|2010|24|||||
The American|2010|68|||||
The Raid|2011|9|||||
The Lunchbox|2013|4|||||
Asterix: The Mansions of the Gods|2014|51|a||||Asterix,The Mansions of the Gods
Run All Night|2015|72|||||
Amy|2015|24|m?||||
The Dressmaker|2015|26|||||
The Last Witch Hunter|2015|147|x?||||
The Red Turtle|2016|7|a||||
A Silent Voice|2016|31|a||||
Live by Night|2016|23|||||
Perfect Strangers|2016|32|||||
Gifted|2017|43|||||
Ballerina|2016|120|a m?||||
The Star|2017|64|a||||
Asterix: The Secret of the Magic Potion|2018|73|a||||The Secret of the Magic Potion
12 Strong|2018|71|||||
Ready or Not|2019|58|x?||||
Greenland|2020|52|||||
Escape Room: Tournament of Champions|2021|66|x||||Escape Room,Tournament of Champions
Creed III|2023|276|s||||
Teenage Mutant Ninja Turtles: Mutant Mayhem|2023|182|a s? h?||||Mutant Mayhem
The Equalizer 3|2023|191|s||||
Megalopolis|2024|14|||||
Mr Nobody Against Putin|2025|1|||||
Lassie Come Home|1943|5|||||
Leave Her to Heaven|1945|8|||||
Anchors Aweigh|1945|8|m||||
Johnny Belinda|1948|4|||||
River of No Return|1954|4|||||
The Rose Tattoo|1955|4|||||
All That Heaven Allows|1955|3|||||
The Young Lions|1958|4|||||
Darling|1965|4|||||
Repulsion|1965|3|x||||
If....|1968|2|||||
The Omega Man|1971|4|||||
Sleuth|1972|6|||||
The Long Goodbye|1973|1|||||
Black Christmas|1974|4|x||||
A Woman Under the Influence|1974|6|||||
Places in the Heart|1984|35|||||
Silverado|1985|32|||||
Friday the 13th: A New Beginning|1985|22|s x||||A New Beginning
Heartburn|1986|53||Meryl Streep|||
The Mosquito Coast|1986|14||Harrison Ford|||
Blind Date|1987|39|||||
Henry V|1989|10|||||
Sea of Love|1989|111|||Samuel L. Jackson||
K-9|1989|43|||||
She-Devil|1989|15||Meryl Streep|||
Cry-Baby|1990|8|m||||
Bird on a Wire|1990|139|||||
Air America|1990|58|||||
Young Guns II|1990|59|s||||
Joe Versus the Volcano|1990|39||Tom Hanks|||
Not Without My Daughter|1991|43|||||
Stop! Or My Mom Will Shoot|1992|71|||||
Sneakers|1992|105|||||
Husbands and Wives|1992|11|||||
Poison Ivy|1992|2|||Leonardo DiCaprio||
The Three Musketeers|1993|111|d||||
Sister Act 2: Back in the Habit|1993|125|s d? m?||||Sister Act 2,Back in the Habit
Jason Goes to Hell: The Final Friday|1993|16|s x||||Jason Goes to Hell,The Final Friday
Wolf|1994|131|x||||
Jack|1996|78||Robin Williams|||
Character|1997|1|||||
The Ice Storm|1997|16|||||
Flubber|1997|178|d|Robin Williams|||
Stepmom|1998|160||Julia Roberts|||
Mercury Rising|1998|93|||||
Gods and Monsters|1998|6|||||
Urban Legend|1998|72|x||||
One True Thing|1998|27||Meryl Streep|||
The Haunting|1999|180|x||||
True Crime|1999|17|||||
Wonder Boys|2000|33|||||
The Man Who Cried|2000|2|||||
Finding Forrester|2000|80|||||
Bring It On|2000|90|||||
Ghosts of Mars|2001|14|x?||||
Osmosis Jones|2001|14|a?||||
The Majestic|2001|37||Jim Carrey|||
40 Days and 40 Nights|2002|95|||||
I Spy|2002|60|||||
Hart's War|2002|33|||||
The Sweetest Thing|2002|69|||||
Out of Time|2003|56|||||
The Lizzie McGuire Movie|2003|56|s d m?||||
Kinsey|2004|17|||||
Flight of the Phoenix|2004|34|||||
Starsky & Hutch|2004|170|s?||||
Napoleon Dynamite|2004|46|||||
Alfie|2004|35|||||
Domino|2005|24|||||
Son of the Mask|2005|60|s h?||||
Are We There Yet?|2005|98|||||
Revolver|2005|7|||||
Stealth|2005|79|||||
Bewitched|2005|131|||||
Firewall|2006|83||Harrison Ford|||
Notes on a Scandal|2006|51|||||
RV|2006|88||Robin Williams|||
The Covenant|2006|38|x||||
When a Stranger Calls|2006|67|x||||
In the Name of the King|2007|13|||||
War|2007|41|||||
The Brave One|2007|69|||||
Love in the Time of Cholera|2007|31|||||
Before the Devil Knows You're Dead|2007|25|||||
Mr. Magorium's Wonder Emporium|2007|70|||||
Inkheart|2008|62|||||
Religulous|2008|14|||Tom Cruise||
Bangkok Dangerous|2008|42|||||
The Stoning of Soraya M.|2008|1|||||
Step Brothers|2008|128|||||
The Uninvited|2009|43|x||||
Gamer|2009|42|||||
Case 39|2009|28|x||||
Charlie St. Cloud|2010|48|||||
Leap Year|2010|33|||||
Piranha 3D|2010|83|s? x?||||
Hot Tub Time Machine|2010|65|||||
Cats & Dogs: The Revenge of Kitty Galore|2010|112|s||||Cats & Dogs,The Revenge of Kitty Galore
Salmon Fishing in the Yemen|2011|35|||||
Detachment|2011|2|||||
The Flowers of War|2011|98|||||
Big Mommas: Like Father, Like Son|2011|83|s||||Big Mommas,Like Father Like Son
Season of the Witch|2011|92|x?||||
The Darkest Hour|2011|65|x||||
The Watch|2012|68|||||
Searching for Sugar Man|2012|9|m?||||
CZ12|2012|171|||||
Rock of Ages|2012|59|m|Tom Cruise|||
The Words|2012|16|||||
Snitch|2013|58|||||
I, Frankenstein|2014|77|||||
The November Man|2014|35|||||
Pawn Sacrifice|2014|6|||||
Legend|2015|43|||||
Me and Earl and the Dying Girl|2015|9|||||
Nerve|2016|85|||||
The Edge of Seventeen|2016|19|||||
Patriots Day|2016|52|||||
The Babysitter|2017|0|x?||||
Mudbound|2017|0|||||
Daddy's Home 2|2017|181|s||||
The House That Jack Built|2018|6|x||||
Widows|2018|76|||||
The 15:17 to Paris|2018|57|||||
Slender Man|2018|52|x||||
If Beale Street Could Talk|2018|21|||||
Boy Erased|2018|12|||||
A Rainy Day in New York|2019|24|||||
Scary Stories to Tell in the Dark|2019|104|x||||
A Beautiful Day in the Neighborhood|2019|68||Tom Hanks|||
Sound of Metal|2019|1|||||
Richard Jewell|2019|45|||||
Emma|2020|29|||||
The Midnight Sky|2020|3|||||
Clifford the Big Red Dog|2021|118|a?||||
Judas and the Black Messiah|2021|8|||||
Spencer|2021|25|||||
Barbarian|2022|46|d? x||||
Marry Me|2022|56|m?||||
Halloween Ends|2022|105|s x||||
Operation Fortune: Ruse de Guerre|2023|49|||||Operation Fortune,Ruse de Guerre
The Lost City|2022|193||Sandra Bullock,Brad Pitt|||
65|2023|61|||||
Expend4bles|2023|51|s||||
Knock at the Cabin|2023|55|x?||||
May December|2023|5|||||
Air|2023|90|||||
The Pope's Exorcist|2023|77|x||||
Twisters|2024|372|s||||
The Apprentice|2024|17|||||
Clayface|2026|138|h? x||||
The Bells of St. Mary's|1945|21|s||||
The Curse of Frankenstein|1957|8|x||||
The Vikings|1958|15|||||
Becket|1964|9|||||
The Fortune Cookie|1966|7|||||
Arabesque|1966|5|||||
The Thomas Crown Affair|1968|14|||||
The Andromeda Strain|1971|12|||||
Play Misty for Me|1971|11|||||
McCabe & Mrs. Miller|1971|8|||||
Death Race 2000|1975|14|||||
The Passenger|1975|1|||||
Smokey and the Bandit|1977|300|||||
Fame|1980|42|m?||||
The Outsiders|1983|26||Tom Cruise|||
Supergirl|1984|14|s? h||||
Starman|1984|29|||||
Critters|1986|13|x?||||
Psycho III|1986|14|s x||||
Innerspace|1987|95|||||
Killer Klowns from Outer Space|1988|44|x?||||
Evil Angels|1988|7||Meryl Streep|||
We're No Angels|1989|10|||||
Pet Sematary|1989|58|x?||||
Road House|1989|62|||||
Jacob's Ladder|1990|26|x||||
Arachnophobia|1990|53|x?||||
Hard to Kill|1990|75|||||
Presumed Innocent|1990|221||Harrison Ford|||
Reality Bites|1994|41|||||
Disclosure|1994|214|||||
Mallrats|1995|2|s?||||
Last Man Standing|1996|47|||||
Lost in Space|1998|136|||||
Psycho|1998|37|x||||
The Thirteenth Floor|1999|18|||||
Mohabbatein|2000|13|m||||
Rabbit-Proof Fence|2002|16|||||
Spy Kids 2: The Island of Lost Dreams|2002|119|s||||Spy Kids 2,The Island of Lost Dreams
House of 1000 Corpses|2003|17|x?||||
Coffee and Cigarettes|2003|8|||||
Basic|2003|43||Samuel L. Jackson|||
Timeline|2003|44|||||
Hidalgo|2004|108|d?||||
Vera Drake|2004|13|||||
Super Size Me|2004|22|||||
Garden State|2004|36|||||
Mindhunters|2004|21|x?||||
Seed of Chucky|2004|25|s x?||||
Angel-A|2005|10|||||
The Marine|2006|22|||||
Paprika|2006|2|a||||
Battle for Terra|2007|6|a||||
Grindhouse|2007|25|x?||||
Underdog|2007|65|h d||||
New York, I Love You|2008|10|||||
Eden Lake|2008|4|x||||
The Secret of Kells|2009|4|a||||
The Invention of Lying|2009|33|||||
The Boat That Rocked|2009|36|||||
Uncle Boonmee Who Can Recall His Past Lives|2010|1|||||
The Losers|2010|30|||||
The Eagle|2011|39|||||
Don 2|2011|32|s||||
A Royal Affair|2012|8|||||
In the House|2012|16|||||
A Thousand Words|2012|22|||||
The Cold Light of Day|2012|25|||||
Serena|2014|5|||||
The Legend of Hercules|2014|61|||||
The DUFF|2015|44|||||
Krampus|2015|62|x?||||
Swiss Army Man|2016|6|x?||||
Why Him?|2016|118|||||
Office Christmas Party|2016|114|||||
Mirai|2018|30|a||||
The Commuter|2018|120|||||
Den of Thieves|2018|80|||||
Mary Queen of Scots|2018|48|||||
The Dead Don't Die|2019|15|x?||||
Dora and the Lost City of Gold|2019|121|||||
Angel Has Fallen|2019|147|s||||
The Hustle|2019|97|||||
Bloodshot|2020|40|h||||
X|2022|15|x||||
Ticket to Paradise|2022|170||Julia Roberts|||
Godzilla Minus One|2023|117|s? x||||
Longlegs|2024|128|x||||
The Good Earth|1937|4|||||
Boys Town|1938|4|||||
National Velvet|1944|6|||||
The Postman Always Rings Twice|1946|5|||||
The Bishop's Wife|1947|3|||||
On the Town|1949|4|m||||
The Man from Laramie|1955|3|||||
Friendly Persuasion|1956|8|||||
Gunfight at the O.K. Corral|1957|11|||||
The Unforgiven|1960|3|||||
The 300 Spartans|1962|77|||||
Zulu|1964|8|||||
The Collector|1965|4|x||||
Battle of the Bulge|1965|4|||||
Is Paris Burning?|1966|37|||||
The Holy Mountain|1973|0|||||
A Star Is Born|1976|80|m?||||
Interiors|1978|10|||||
Tender Mercies|1983|8|||||
Birdy|1984|1|||||
Weird Science|1985|39|||||
St. Elmo's Fire|1985|38|||||
Prince of Darkness|1987|14|x||||
Hope and Glory|1987|10|m?||||
Moonwalker|1988|67|h? m||||
Police Academy 5: Assignment Miami Beach|1988|54|s||||Police Academy 5,Assignment Miami Beach
Internal Affairs|1990|48|||||
Reversal of Fortune|1990|15|||||
White Hunter Black Heart|1990|2|||||
White Men Can't Jump|1992|91|||||
Lorenzo's Oil|1992|7|||||
Braindead|1992|0|x?||||
Honey, I Blew Up the Kid|1992|96|s d||||
Kalifornia|1993|2|x|Brad Pitt|||
Dragon: The Bruce Lee Story|1993|64|||||Dragon,The Bruce Lee Story
The Madness of King George|1994|27|||||
The Jungle Book|1994|70|d||||
Color of Night|1994|47|x?||||
The Pagemaster|1994|14|a?||||
Wyatt Earp|1994|56|||||
Fair Game|1995|12|||||
Congo|1995|152|||||
French Kiss|1995|102|||||
Courage Under Fire|1996|101|||||
The Quest|1996|57|||||
Selena|1997|36|m?||||
Great Expectations|1998|56|||||
Who Am I?|1998|19|||||
Paulie|1998|27|||||
Blast from the Past|1999|40|||||
Sweet and Lowdown|1999|4|||||
Shaft|2000|107|s|Samuel L. Jackson|||
Quills|2000|18|||||
Pollock|2000|10|||||
Save the Last Dance|2001|132|m?||||
Thirteen Ghosts|2001|68|x||||
Kiss of the Dragon|2001|64|||||
Riding in Cars with Boys|2001|36|||||
The Shipping News|2001|25|||||
Jason X|2001|17|s x||||
Life or Something Like It|2002|17|||||
Whale Rider|2002|41|||||
Mr. Deeds|2002|171|||||
Enough|2002|52|||||
Cabin Fever|2002|31|x?||||
Lilya 4-ever|2002|1|||||
The Mothman Prophecies|2002|55|x||||
Changing Lanes|2002|95||Samuel L. Jackson|||
The Rules of Attraction|2002|12|||||
The Medallion|2003|34|||||
House of Sand and Fog|2003|17|||||
Harold & Kumar Go to White Castle|2004|24|||||
The Merchant of Venice|2004|21|||||
Ella Enchanted|2004|27|||||
Vanity Fair|2004|19|||||
Spanglish|2004|55|||||
Mysterious Skin|2004|2|||||
In Her Shoes|2005|84|||||
The Squid and the Whale|2005|11|||||
Rumor Has It|2005|89|||||
The Painted Veil|2006|27|||||
The Wicker Man|2006|39|m? x||||
Amazing Grace|2006|32|||||
Bobby|2006|21|||||
The Guardian|2006|95|d?||||
Goya's Ghosts|2006|9|||||
The Grudge 2|2006|71|s x||||
Accepted|2006|39|||||
Copying Beethoven|2006|6|m?||||
The Heartbreak Kid|2007|128|||||
Premonition|2007|84|x?|Sandra Bullock|||
No Reservations|2007|93|||||
Awake|2007|33|||||
Epic Movie|2007|87|||||
Hostel: Part II|2007|36|s x||||Hostel,Part II
The Nanny Diaries|2007|48|||||
The Love Guru|2008|41|||||
The Bank Job|2008|66|||||
Punisher: War Zone|2008|10|s? h?||||Punisher,War Zone
Doomsday|2008|22|||||
Harold & Kumar Escape from Guantanamo Bay|2008|43|s||||
Funny People|2009|71|||||
I Love You, Man|2009|92|||||
Paul Blart: Mall Cop|2009|186|||||Paul Blart,Mall Cop
Astro Boy|2009|42|a h?|Samuel L. Jackson|||
Marmaduke|2010|90|a?||||
Step Up 3D|2010|159|s d? m?||||
Burlesque|2010|90|m||||
Get Him to the Greek|2010|96|s? m?||||
What's Your Number?|2011|30|||||
Your Highness|2011|28|||||
The Change-Up|2011|76|||||
That's My Boy|2012|58|||||
Red Dawn|2012|51|||||
End of Watch|2012|58|||||
Kon-Tiki|2012|23|||||
Getaway|2013|12|||||
Diana|2013|22|||||
R.I.P.D.|2013|78|||||
Before I Go to Sleep|2014|15|||||
Skiptrace|2016|137|||||
Colonia|2015|4|||||
Monster Trucks|2016|64|||||
Pride and Prejudice and Zombies|2016|16|x?||||
The Birth of a Nation|2016|17|||||
How to Be Single|2016|112|||||
The Space Between Us|2017|16|||||
Suburbicon|2017|13|||||
Midnight Sun|2018|27|||||
The First Purge|2018|137|s? x?||||
Long Shot|2019|54|||||
Extremely Wicked, Shockingly Evil and Vile|2019|10|||||
Yesterday|2019|155|m?||||
Judy|2019|46|m?||||
Booksmart|2019|25|||||
After|2019|70|||||
The Prom|2020|0|m|Meryl Streep|||
Beau Is Afraid|2023|12|||||
Priscilla|2023|33|||||
Borderlands|2024|33|||||
IF|2024|190|a?||||
A Quiet Place: Day One|2024|262|s? x||||A Quiet Place,Day One
Fly Me to the Moon|2024|42|||||
Paddington in Peru|2024|211|a? s||||
Smile 2|2024|138|s m? x||||
The Bride!|2026|24|x||||
The Drama|2026|135|||||
Send Help|2026|94|d? x||||
The Invite|2026|63|m?||||
Fjord|2026|4|||||
Duel in the Sun|1946|20|||||
The Stranger|1946|3|||||
Journey to the Center of the Earth|1959|10|||||
Days of Wine and Roses|1962|8|||||
Alfie|1966|19|||||
Cactus Flower|1969|26|||||
Jeremiah Johnson|1972|45|||||
The Taking of Pelham One Two Three|1974|19|||||
The Last Tycoon|1976|2|||||
The Gauntlet|1977|35|||||
Stardust Memories|1980|10|||||
Body Heat|1981|24|||||
Outland|1981|18|||||
Evil Under the Sun|1982|6|||||
Rumble Fish|1983|2|||||
Children of the Corn|1984|15|x?||||
The Cotton Club|1984|26|m?||||
My Beautiful Laundrette|1985|3|||||
Desperately Seeking Susan|1985|27|||||
Sid and Nancy|1986|3|m?||||
Friday the 13th Part VII: The New Blood|1988|19|s x||||Friday the 13th Part VII,The New Blood
Cyborg|1989|10|||||
Turner & Hooch|1989|71|d?|Tom Hanks|||
Teenage Mutant Ninja Turtles II: The Secret of the Ooze|1991|80|s h?||||Teenage Mutant Ninja Turtles II,The Secret of the Ooze
Highlander II: The Quickening|1991|16|s||||Highlander II,The Quickening
The Rocketeer|1991|47|h? d||||
Teenage Mutant Ninja Turtles III|1993|54|s h?||||
Sliver|1993|124|||||
Rumble in the Bronx|1995|76|||||
Chain Reaction|1996|60|||||
Mortal Kombat Annihilation|1997|51|s||||
Breakdown|1997|50|||||
The Saint|1997|169|||||
Central Station|1998|22|||||
Lake Placid|1999|57|x?||||
The General's Daughter|1999|150|||||
Inspector Gadget|1999|134|h? d||||
Brother 2|2000|1|s||||
Rules of Engagement|2000|72||Samuel L. Jackson|||
Little Nicky|2000|58|||||
The Cell|2000|104|x||||
Heartbreakers|2001|58|||||
The Last Castle|2001|28|||||
Dr. Dolittle 2|2001|176|s||||
Sympathy for Mr. Vengeance|2002|2|||||
Big Fat Liar|2002|53|||||
Simone|2002|20|||||
Just Married|2003|102|||||
Honey|2003|65|m?||||
Lady Vengeance|2005|24|||||
Sydney White|2007|14|||||
Wild Hogs|2007|254|d?||||
Blindness|2008|20|x||||
Admiral|2008|39|||||
Daybreakers|2009|51|x?||||
12 Rounds|2009|17|||||
The Girl with the Dragon Tattoo|2009|104|||||
Coco Before Chanel|2009|51|||||
30 Minutes or Less|2011|41|||||
Spy Kids: All the Time in the World|2011|86|s||||Spy Kids,All the Time in the World
Only God Forgives|2013|11|||||
What We Do in the Shadows|2014|7|x?||||
A Walk Among the Tombstones|2014|62|||||
Unfriended|2014|64|x||||
Paterson|2016|11|||||
What Happened to Monday|2017|28|||||
A Bad Moms Christmas|2017|130|s||||
Hunter Killer|2018|32|||||
The Guilty|2018|5|||||
The Wandering Earth|2019|700|||||
Dark Waters|2019|23|||||
Cold Pursuit|2019|76|||||
Happy Death Day 2U|2019|65|s x?||||
Bad Luck Banging or Loony Porn|2021|0|||||
Where the Crawdads Sing|2022|144|||||
Babygirl|2024|65|||||
Nuremberg|2025|71|||||
So Dear to My Heart|1948|4|a? d m?||||
Jailhouse Rock|1957|4|m||||
Peyton Place|1957|26|||||
I Want to Live!|1958|4|||||
BUtterfield 8|1960|10|||||
Never on Sunday|1960|4|||||
El Cid|1961|27|||||
The Nutty Professor|1963|19|||||
55 Days at Peking|1963|10|||||
The Cardinal|1963|11|||||
The Flight of the Phoenix|1965|3|||||
Major Dundee|1965|2|||||
Dracula: Prince of Darkness|1966|2|s x||||Prince of Darkness
Khartoum|1966|3|||||
Barefoot in the Park|1967|30|||||
Doctor Dolittle|1967|9|m||||
In Cold Blood|1967|13|||||
The Party|1968|3|||||
Hang 'Em High|1968|11|||||
Women in Love|1969|4|||||
Joe Kidd|1972|6|||||
What's Up, Doc?|1972|66|||||
The Parallax View|1974|3|||||
The Turning Point|1977|34|m?||||
Pumping Iron|1977|50|||||
Exorcist II: The Heretic|1977|31|s x||||Exorcist II,The Heretic
Pretty Baby|1978|6|||||
Brubaker|1980|37|||||
Firestarter|1984|17|x||||
Poltergeist II: The Other Side|1986|75|s x||||Poltergeist II,The Other Side
Hoosiers|1986|29|||||
No Retreat, No Surrender|1985|5|||||
Bagdad Cafe|1987|4|||||
Red Scorpion|1988|4|||||
A Dry White Season|1989|4|||||
Music Box|1989|6|||||
Leatherface: The Texas Chainsaw Massacre III|1990|6|s x||||Leatherface,The Texas Chainsaw Massacre III
Havana|1990|36|||||
Alice|1990|7|||||
Frankie & Johnny|1991|67|||||
Curly Sue|1991|34|||||
School Ties|1992|15|||||
Forever Young|1992|128|||||
Single White Female|1992|84|||||
Leprechaun|1993|8|x?||||
Nell|1994|107|||||
On Deadly Ground|1994|78|||||
Police Academy: Mission to Moscow|1994|4|s||||Police Academy,Mission to Moscow
Sabrina|1995|87||Harrison Ford|||
To Wong Foo, Thanks for Everything! Julie Newmar|1995|48|||Robin Williams||
The Fan|1996|42|||||
Sling Blade|1996|34|||||
Volcano|1997|123|||||
Blues Brothers 2000|1998|32|s m?||||
The Wedding Singer|1998|123|m?||||
Message in a Bottle|1999|118|||||
Virus|1999|31|x||||
Random Hearts|1999|75||Harrison Ford|||
The Astronaut's Wife|1999|20|x||||
The End of the Affair|1999|11|||||
Music of the Heart|1999|15|m?|Meryl Streep|||
Pushing Tin|1999|8|||||
Election|1999|17|||||
Proof of Life|2000|63|||||
Sexy Beast|2000|10|||||
The Believer|2001|1|||||
Bandits|2001|68|||||
Driven|2001|55|||||
The Four Feathers|2002|29|||||
Femme Fatale|2002|17|||||
Punch-Drunk Love|2002|25|||||
The Adventures of Pluto Nash|2002|7|||||
Interstate 60|2002|0|||||
Under the Tuscan Sun|2003|59|d?||||
Bulletproof Monk|2003|38|||||
Daddy Day Care|2003|164|||||
National Security|2003|55|||||
Two Brothers|2004|62|||||
The Forgotten|2004|118|x?||||
Christmas with the Kranks|2004|97|||||
Everything Is Illuminated|2005|4|||||
Water|2005|10|s||||
Rescue Dawn|2006|7|||||
Infamous|2006|3||Sandra Bullock|||
The Omen|2006|120|x||||
American Pie Presents: Beta House|2007|19|s||||Beta House
Reign Over Me|2007|22|||||
The 11th Hour|2007|1|||Leonardo DiCaprio||
Planet Terror|2007|11|x?||||
The Hills Have Eyes 2|2007|38|s x||||
Garfield Gets Real|2007|2|a||||
Nim's Island|2008|100|||||
Wild Child|2008|22|||||
Aliens in the Attic|2009|60|||||
Couples Retreat|2009|172|||||
She's Out of My League|2010|50|||||
Faster|2010|36|||||
Nanny McPhee and the Big Bang|2010|93|s||||
Cop Out|2010|56|||||
Devil|2010|63|x||||
Coriolanus|2011|2|||||
Paranormal Activity 4|2012|143|x||||
Secret of the Wings|2012|67|a s||||
Texas Chainsaw 3D|2013|47|s x||||
The Spectacular Now|2013|7|||||
The Way, Way Back|2013|27|||||
Into the Storm|2014|162|||||
Predestination|2014|5|||||
Pride|2014|19|||||
The Pirate Fairy|2014|74|a s||||
Knight of Cups|2015|1|||||
Hitman: Agent 47|2015|82|s?||||Hitman,Agent 47
Macbeth|2015|16|||||
Southpaw|2015|94|||||
Woman in Gold|2015|62|||||
Vacation|2015|107|s||||
Concussion|2015|50||Will Smith|||
The Man Who Knew Infinity|2015|12|||||
Free State of Jones|2016|25|||||
Anthropoid|2016|5|||||
Sing Street|2016|14|m?||||
Rough Night|2017|47|||||
Wonder Wheel|2017|16|||||
At Eternity's Gate|2018|12|||||
Searching|2018|76|||||
Bad Times at the El Royale|2018|32|||||
Mr. Jones|2019|3|||||
Crawl|2019|92|x||||
Good Boys|2019|111|||||
Fantasy Island|2020|49|s? x||||
Chaos Walking|2021|27|||||
The Tomorrow War|2021|19|||||
Tick, Tick... Boom!|2021|0|m||||
Flee|2021|2|a||||
Downton Abbey: A New Era|2022|93|s||||Downton Abbey,A New Era
Talk to Me|2022|92|x||||
The Exorcist: Believer|2023|137|s x||||The Exorcist,Believer
Renfield|2023|27|x?||||
Monkey Man|2024|35|||||
No Other Land|2024|4|||||
The Room Next Door|2024|22|||||
Karate Kid: Legends|2025|117|s||||Karate Kid,Legends
The Voice of Hind Rajab|2025|6|||||
Coyote vs. Acme|2026|126|a? s?||||
The Sheep Detectives|2026|133|||||
Scary Movie|2026|232|s x?||||
I Play Rocky|2026|54|||||
Resident Evil|2026|427|s? x?||||
Hatari!|1962|13|||||
Coogan's Bluff|1968|3|||||
The Devils|1971|11|x||||
My Name Is Nobody|1973|11|||||
Thunderbolt and Lightfoot|1974|25|||||
The Hills Have Eyes|1977|25|x||||
Snake in the Eagle's Shadow|1978|3|||||
Convoy|1978|45|||||
Coup de Torchon|1981|16|||||
The Howling|1981|19|x||||
Creepshow|1982|21|x?||||
To Live and Die in L.A.|1985|17|m?||||
Little Shop of Horrors|1986|54|m x?||||
Little Vera|1988|1|||||
The Bear|1988|32|||||
Bill & Ted's Excellent Adventure|1989|40|||||
The Russia House|1990|23|||||
Raise the Red Lantern|1991|3|||||
Armour of God II: Operation Condor|1991|24|s||||Armour of God II,Operation Condor
Sudden Death|1995|64|||||
A Walk in the Clouds|1995|91|||||
Spawn|1997|88|h x?||||
Soldier|1998|15|||||
The X-Files|1998|189|s x||||
Blue Streak|1999|118|||||
101 Reykjavík|2000|1|||||
Under Suspicion|2000|1|||||
High Fidelity|2000|47|d?||||
The Tigger Movie|2000|96|a s d m||||
Millennium Actress|2001|0|||||
Crocodile Dundee in Los Angeles|2001|39|s||||
The Quiet American|2002|28|||||
Piglet's Big Movie|2003|63|a s m||||
Wicker Park|2004|22|||||
The Weather Man|2005|19|||||
Brick|2005|4|||||
Pooh's Heffalump Movie|2005|53|a m||||
This Is England|2006|8|||||
Take the Lead|2006|66|m?||||
Synecdoche, New York|2008|4|||||
Black Lightning|2009|22|h||||
Love Happens|2009|36|||||
State of Play|2009|89|||||
Submarine|2010|5|||||
Repo Men|2010|18|||||
Beastly|2011|43|x||||
Paranormal Activity 3|2011|207|s? x||||
Citizenfour|2014|3|||||
Jersey Boys|2014|68|m||||
Son of God|2014|71|||||
By the Sea|2015|3||Brad Pitt|||
The Gunman|2015|24|||||
The Brand New Testament|2015|16|||||
Victor Frankenstein|2015|34|x||||
Jungle|2017|2|||||
Burning|2018|8|||||
Adrift|2018|60|||||
22 July|2018|4|||||
I Feel Pretty|2018|98|||||
Anna|2019|33|||||
Vivarium|2019|0|x||||
Ne Zha|2019|743|a||||
Underwater|2020|41|x?||||
Wrath of Man|2021|104|||||
Holy Spider|2022|2|||||
Dog|2022|85|||||
The Woman King|2022|98|||||
Plane|2023|74|||||
No Other Choice|2025|40|||||
Dracula|2025|42|x||||
The Hunchback of Notre Dame|1939|3|||||
Wilson|1944|3|||||
Easter Parade|1948|7|m||||
Little Women|1949|6|||||
Battleground|1949|6|||||
Samson and Delilah|1949|26|||||
The Naked Spur|1953|4|||||
White Christmas|1954|33|m||||
Picnic|1955|9|||||
Moby Dick|1956|5|||||
The Blob|1958|4|x||||
Auntie Mame|1958|23|m?||||
The Horse Soldiers|1959|4|||||
Solomon and Sheba|1959|12|||||
Birdman of Alcatraz|1962|3|||||
The Cincinnati Kid|1965|7|||||
Seconds|1966|2|x||||
The Taming of the Shrew|1967|8|||||
The Odd Couple|1968|44|||||
Pink Floyd: Live at Pompeii|1972|6|m?||||Pink Floyd,Live at Pompeii
A Touch of Class|1973|17|m?||||
Conversation Piece|1974|0|||||
Shampoo|1975|60|||||
The Pink Panther Strikes Again|1976|75|s||||
The Wiz|1978|22|m||||
10|1979|107|||||
The Champ|1979|65|||||
Bronco Billy|1980|24|||||
9 to 5|1980|104|||||
Blow Out|1981|14|||||
Frances|1982|5|||||
A Midsummer Night's Sex Comedy|1982|9|||||
Psycho II|1983|35|s x||||
Sixteen Candles|1984|24|||||
The Woman in Red|1984|25|||||
The Bounty|1984|18|||||
A Soldier's Story|1984|22|||||
Year of the Dragon|1985|19|||||
Mask|1985|48|||||
Re-Animator|1985|2|x?||||
Round Midnight|1986|10|m||||
Three Men and a Baby|1987|240|d?||||
Braddock: Missing in Action III|1988|7|s||||Braddock,Missing in Action III
Pink Cadillac|1989|12|m?||Jim Carrey||
The Fabulous Baker Boys|1989|18|m||||
New York Stories|1989|11|d?||||
Parenthood|1989|126|||||
Friday the 13th Part VIII: Jason Takes Manhattan|1989|14|s x||||Friday the 13th Part VIII,Jason Takes Manhattan
The Grifters|1990|13|||||
Captain America|1990|0|s? h||||
The Exorcist III|1990|44|x||Samuel L. Jackson||
Look Who's Talking Too|1990|121|s||||
Hamlet|1990|22|||||
The Sheltering Sky|1990|2|||||
Out for Justice|1991|40|||||
Regarding Henry|1991|88||Harrison Ford|||
Shadows and Fog|1991|3|||||
Jungle Fever|1991|44||Samuel L. Jackson|||
The Hand That Rocks the Cradle|1992|140|||||
Hellraiser III: Hell on Earth|1992|12|x||||Hellraiser III,Hell on Earth
Hoffa|1992|29|||||
Hero|1992|67|||||
Memoirs of an Invisible Man|1992|14|||||
The Wedding Banquet|1993|24|||||
Homeward Bound: The Incredible Journey|1993|57|d||||Homeward Bound,The Incredible Journey
The Good Son|1993|61|x?||||
The Vanishing|1993|15|x|Sandra Bullock|||
Nowhere to Run|1993|64|||||
Made in America|1993|105||Will Smith|||
Rising Sun|1993|107|||||
Mad Dog and Glory|1993|24|||||
Airheads|1994|5|||||
Blue Sky|1994|3|||||
Virtuosity|1995|37|||||
Nine Months|1995|138||Robin Williams|||
Father of the Bride Part II|1995|103|s d?||||
It Takes Two|1995|20|||||
Spy Hard|1996|84|||||
The Craft|1996|56|x||||
Crash|1996|23|||||
Fire Down Below|1997|24|||||
In & Out|1997|64|||||
Midnight in the Garden of Good and Evil|1997|25|||||
A Night at the Roxbury|1998|30|||||
Mighty Joe Young|1998|51|d||||
Very Bad Things|1998|21|||||
EDtv|1999|35|||||
But I'm a Cheerleader|1999|3|||||
Dracula 2000|2000|47|s? x||||
Red Planet|2000|34|||||
Get Carter|2000|19|||||
The Next Best Thing|2000|24|||||
Where the Heart Is|2000|40|||||
Joy Ride|2001|37|||||
15 Minutes|2001|56|||||
The Order|2001|1|||||
Frailty|2001|17|x||||
Eight Legged Freaks|2002|46|x?||||
The Magdalene Sisters|2002|21|||||
Cube 2: Hypercube|2002|4|s x||||Cube 2,Hypercube
Showtime|2002|78|||||
The Santa Clause 2|2002|173|s d||||
Latter Days|2003|1|||||
Gigli|2003|7|||||
The Human Stain|2003|25|||||
Dreamcatcher|2003|76|x||||
Swimming Pool|2003|22|||||
Kangaroo Jack|2003|90|||||
The Missing|2003|38|||||
The Edukators|2004|8|||||
The Assassination of Richard Nixon|2004|4|||||
Layer Cake|2004|12|||||
Exorcist: The Beginning|2004|78|s? x||||Exorcist,The Beginning
Raising Helen|2004|50|d?||||
The World's Fastest Indian|2005|18|||||
The Adventures of Sharkboy and Lavagirl|2005|72|h||||
Oliver Twist|2005|43|||||
Prime|2005|68||Meryl Streep|||
The Dukes of Hazzard|2005|110|s?||||
A Scanner Darkly|2006|8|a?||||
Away from Her|2006|9|||||
All the King's Men|2006|10|||||
Black Christmas|2006|22|x||||
Aquamarine|2006|23|||||
A Prairie Home Companion|2006|27|m|Meryl Streep|||
Miss Potter|2006|36|||||
After the Wedding|2006|12|||||
Be Kind Rewind|2008|31|||||
The Messengers|2007|55|x||||
The Game Plan|2007|147|d||||
Vacancy|2007|35|x||||
Control|2007|9|m?||||
Blades of Glory|2007|146|||||
Obsessed|2009|74|||||
World's Greatest Dad|2009|0||Robin Williams|||
Everybody's Fine|2009|16|||||
Hotel for Dogs|2009|117|||||
Desert Flower|2009|15|||||
Push|2009|49|h||||
The Soloist|2009|38|m?||||
The Men Who Stare at Goats|2009|69|||||
Duplicity|2009|78||Julia Roberts|||
The Company Men|2010|8|||||
Legion|2010|68|x?||||
Morning Glory|2010|60||Harrison Ford|||
Jackass 3D|2010|172|||||
Undisputed III: Redemption|2010|0|s||||Undisputed III,Redemption
The Debt|2010|46|||||
Pina|2011|15|m?||||
Diary of a Wimpy Kid: Rodrick Rules|2011|72|s||||Diary of a Wimpy Kid,Rodrick Rules
Act of Valor|2012|81|||||
The Place Beyond the Pines|2012|47|||||
Last Vegas|2013|134|||||
Escape from Planet Earth|2013|75|a||||
Parkland|2013|2|||||
Mandela: Long Walk to Freedom|2013|28|||||Mandela,Long Walk to Freedom
Sabotage|2014|22|||||
Winter's Tale|2014|31||Will Smith|||
St. Vincent|2014|55|||||
Clouds of Sils Maria|2014|5|||||
Deliver Us from Evil|2014|88|x||||
Paranormal Activity: The Marked Ones|2014|91|s? x||||Paranormal Activity,The Marked Ones
The Water Diviner|2014|38|||||
Love, Rosie|2014|26|||||
A Most Violent Year|2014|12|||||
The Homesman|2014|8||Meryl Streep|||
The Babadook|2014|11|x||||
Point Break|2015|134|||||
A Bigger Splash|2015|8|||||
Our Brand Is Crisis|2015|9||Sandra Bullock|||
Ip Man 3|2015|157|s||||
Rules Don't Apply|2016|4|||||
20th Century Women|2016|9|||||
Loving|2016|13|||||
Miss Sloane|2016|9|||||
47 Meters Down|2017|63|x?||||
The Mountain Between Us|2017|63|||||
Breathe|2017|5|||||
You Were Never Really Here|2017|9|||||
Motherless Brooklyn|2019|19|||||
The Peanut Butter Falcon|2019|24|||||
Child's Play|2019|45|s? x||||
Hitman's Wife's Bodyguard|2021|70|s|Samuel L. Jackson|||
In the Heights|2021|45|m||||
Ambulance|2022|52|||||
Chip 'n Dale: Rescue Rangers|2022|1|a? d||||Chip 'n Dale,Rescue Rangers
Guy Ritchie's The Covenant|2023|22|||||
Anyone but You|2023|220|||||
Love Lies Bleeding|2024|13|||||
Immaculate|2024|35|x||||
Abigail|2024|43|m? x?||||
Wolf Man|2025|37|s? x||||
The Monkey|2025|69|x?||||
The Accountant 2|2025|103|s||||
A Working Man|2025|89|||||
Materialists|2025|108|||||
Bridget Jones: Mad About the Boy|2025|140|s||||Mad About the Boy
Hope|2026|54|||||
Heart of the Beast|2026|196||Brad Pitt|||
Hexed|2026|140|a d||||
Goat|2026|195|a||||
Cat People|1942|8|x||||
Captain Horatio Hornblower|1951|5|||||
Mister Roberts|1955|21|||||
Operation Petticoat|1959|9|||||
Grand Prix|1966|21|||||
The Shootist|1976|13|||||
Sorcerer|1977|6|||||
Invasion of the Body Snatchers|1978|25|x||||
Phantasm|1979|22|x||||
Zombi 2|1979|2|s x||||
Scanners|1981|6|x?||||
Diva|1981|20|m?||||
The Transformers: The Movie|1986|11|a s||||The Transformers,The Movie
The Hitcher|1986|6|x||||
Hellbound: Hellraiser II|1988|12|s x||||Hellbound,Hellraiser II
The Cook, the Thief, His Wife & Her Lover|1989|8|||||
Police Academy 6: City Under Siege|1989|33|s||||Police Academy 6,City Under Siege
The Adventures of Ford Fairlane|1990|21|m?||||
What About Bob?|1991|64|d?||||
Bad Lieutenant|1992|2|||||
Cool World|1992|14|a?|Brad Pitt|||
Serial Mom|1994|8|||||
Muriel's Wedding|1994|16|||||
The Preacher's Wife|1996|57|d? m?||||
Bottle Rocket|1996|1|||||
First Strike|1996|53|s||||
Air Bud|1997|29|d||||
Mr. Nice Guy|1997|32|||||
Fallen|1998|25|x||||
Universal Soldier: The Return|1999|11|s||||Universal Soldier,The Return
Van Wilder|2002|38|||||
In the Cut|2003|24|||||
Anything Else|2003|14|||||
Melinda and Melinda|2004|20|||||
Primer|2004|1|||||
The Alamo|2004|26|d?||||
Land of the Dead|2005|47|s x?||||
Clerks II|2006|27|s||||
Date Movie|2006|85|||||
Shortbus|2006|5|||||
Alatriste|2006|23|||||
Undisputed II: Last Man Standing|2006|11|s||||Undisputed II,Last Man Standing
Rogue|2007|5|x?||||
Winx Club: The Secret of the Lost Kingdom|2007|19|a||||Winx Club,The Secret of the Lost Kingdom
Cleaner|2007|6||Samuel L. Jackson|||
The Strangers|2008|82|x||||
Arthur and the Revenge of Maltazard|2009|78|||||
The Box|2009|33|x||||
Animal Kingdom|2010|7|||||
Apollo 18|2011|26|x||||
Priest|2011|78|x?||||
White Tiger|2012|7|||||
Safe|2012|41|||||
Tad, The Lost Explorer|2012|61|a||||
The Green Inferno|2013|13|x?||||
That Awkward Moment|2014|53|||||
Mommy|2014|13|||||
The 33|2015|28|||||
Barely Lethal|2015|1||Samuel L. Jackson|||
We Are Your Friends|2015|11|m?||||
The Wailing|2016|51|x||||
Underworld: Blood Wars|2016|81|s x?||||Blood Wars
First Reformed|2017|4|||||
Roman J. Israel, Esq.|2017|13|||||
A Dog's Purpose|2017|205|||||
Attraction|2017|19|||||
The Darkest Minds|2018|41|||||
Holmes & Watson|2018|42|||||
Girl|2018|4|m?||||
Playmobil: The Movie|2019|16|a m?||||Playmobil,The Movie
The Green Knight|2021|20|||||
Candyman|2021|77|s x||||
The Unbearable Weight of Massive Talent|2022|29|||||
Asterix & Obelix: The Middle Kingdom|2023|46|||||The Middle Kingdom
Gran Turismo|2023|122|||||
Black Phone 2|2025|133|s x||||
Random Harvest|1942|8|||||
Madame Curie|1943|5|||||
Heaven Can Wait|1943|4|||||
Since You Went Away|1944|7|||||
The Razor's Edge|1946|5|||||
To Each His Own|1946|4|||||
Vera Cruz|1954|11|||||
Bus Stop|1956|7|||||
Love Me Tender|1956|4|m||||
A Farewell to Arms|1957|20|||||
The Long, Hot Summer|1958|4|||||
Let's Make Love|1960|6|m||||
King of Kings|1961|13|||||
Cheyenne Autumn|1964|4|||||
The Hill|1965|4|||||
Genghis Khan|1965|2|||||
Faster, Pussycat! Kill! Kill!|1965|0|||||
The Sons of Katie Elder|1965|23|||||
Cast a Giant Shadow|1966|4|||||
The Bible: In the Beginning...|1966|35|||||The Bible,In the Beginning...
The Blue Max|1966|16|||||
Born Free|1966|4|||||
The Bridge at Remagen|1969|2|||||
The Sicilian Clan|1969|9|||||
Rio Lobo|1970|4|||||
The Beguiled|1971|1|||||
Summer of '42|1971|32|||||
Carnal Knowledge|1971|12|||||
The Candidate|1972|2|||||
Brother Sun, Sister Moon|1972|1|||||
Jesus Christ Superstar|1973|24|m||||
Zardoz|1974|2|||||
The Four Musketeers|1974|9|||||
French Connection II|1975|12|s||||
Revenge of the Pink Panther|1978|50|s||||
The Driver|1978|5|||||
Lion of the Desert|1981|1|||||
Cruising|1980|20|x?||||
Coal Miner's Daughter|1980|67|m||||
Stripes|1981|85|||||
History of the World, Part I|1981|32|m||||
Twilight Zone: The Movie|1983|42|x|||Steven Spielberg|Twilight Zone,The Movie
Under Fire|1983|6|||||
Greystoke: The Legend of Tarzan, Lord of the Apes|1984|46|||||Greystoke,The Legend of Tarzan Lord of the Apes
Bachelor Party|1984|38||Tom Hanks|||
The Natural|1984|48|||||
This Is Spinal Tap|1984|6|m?||||
American Ninja|1985|10|||||
Missing in Action 2: The Beginning|1985|11|s?||||Missing in Action 2,The Beginning
Henry: Portrait of a Serial Killer|1986|1|x||||Henry,Portrait of a Serial Killer
Something Wild|1986|8|||||
Married to the Mob|1988|21|||||
Bull Durham|1988|51|||||
Bird|1988|2|m?||||
Young Guns|1988|56|||Tom Cruise||
Tequila Sunrise|1988|106|||||
A Grand Day Out|1989|0|a||||
Marked for Death|1990|58|||||
Darkman|1990|49|h||||
Mermaids|1990|35|||||
Problem Child|1990|72|||||
The Commitments|1991|15|m||||
Showdown in Little Tokyo|1991|2|||||
Damage|1992|31|||||
Loaded Weapon 1|1993|51||Samuel L. Jackson|||
The Man Without a Face|1993|37|||||
Coneheads|1993|21|||||
Geronimo: An American Legend|1993|19|||||Geronimo,An American Legend
I Love Trouble|1994|62|d?|Julia Roberts|||
My Girl 2|1994|28|s||||
The Getaway|1994|30|||||
A Troll in Central Park|1994|0|a m||||
Free Willy 2: The Adventure Home|1995|68|s||||Free Willy 2,The Adventure Home
Friday|1995|27|m?||||
Nick of Time|1995|8|||||
Something to Talk About|1995|77||Julia Roberts|||
Maximum Risk|1996|52|||||
One Fine Day|1996|98|||||
Beautiful Girls|1996|27|||||
James and the Giant Peach|1996|29|a? d m||||
The Phantom|1996|24|h||||
Fire|1996|1|||||
She's the One|1996|14|||||
Emma|1996|37|||||
The Sweet Hereafter|1997|3|||||
Mimic|1997|26|x||||
Murder at 1600|1997|41|||||
The Red Violin|1998|10||Samuel L. Jackson|||
Playing by Heart|1998|4|||||
Velvet Goldmine|1998|4|m||||
Forces of Nature|1999|94||Sandra Bullock|||
Sunshine|1999|8|||||
Nurse Betty|2000|29|m?||||
The Adventures of Rocky and Bullwinkle|2000|35|a?||||
Small Time Crooks|2000|30|||||
Dungeons & Dragons|2000|34|||||
Hollywood Ending|2002|15|||||
Shattered Glass|2003|3|||||
Beyond Borders|2003|12|||||
Holes|2003|71|d||||
Veronica Guerin|2003|9|d?||||
Godzilla: Final Wars|2004|9|s||||Final Wars
Laws of Attraction|2004|30|m?||||
The Sisterhood of the Traveling Pants|2005|42|||||
Must Love Dogs|2005|58|||||
Unleashed|2005|51|||||
Be Cool|2005|96|s m?||||
Proof|2005|14|||||
Casanova|2005|38|d?||||
The Family Stone|2005|93|||||
The Devil's Rejects|2005|21|s x?||||
Just Friends|2005|51|||||
The Fog|2005|46|x||||
The Producers|2005|38|m||||
Valiant|2005|62|||||
The Secret|2006|66|||||
Tenacious D in The Pick of Destiny|2006|14|m||||
Fast Food Nation|2006|2|||||
Deck the Halls|2006|47|||||
Penelope|2006|21|||||
My Super Ex-Girlfriend|2006|61|h||||
The Good German|2006|6|||||
The Namesake|2006|20|||||
Mr. Brooks|2007|48|||||
Death at a Funeral|2007|47|||||
The Edge of Heaven|2007|18|||||
A Mighty Heart|2007|19|||||
Dan in Real Life|2007|68|d?||||
Diary of the Dead|2007|5|s? x||||
Nancy Drew|2007|31|||||
Sex Drive|2008|19|||||
Pride and Glory|2008|31|||||
Passengers|2008|6|||||
Fool's Gold|2008|111|||||
Prom Night|2008|57|x||||
Enter the Void|2009|2|||||
Solomon Kane|2009|20|||||
Exam|2009|0|||||
Tinker Bell and the Lost Treasure|2009|9|a s||||
Inside Job|2010|8|||||
Green Zone|2010|95|||||
The Whistleblower|2010|2|||||
Vampires Suck|2010|81|x?||||
The Back-up Plan|2010|78|||||
When in Rome|2010|43|d?||||
Killers|2010|98|||||
Somewhere|2010|15|m?||||
Heartbeats|2010|1|||||
Another Earth|2011|2|||||
In the Land of Blood and Honey|2011|1|||||
Don't Be Afraid of the Dark|2010|38|x||||
Chernobyl Diaries|2012|37|x||||
The Odd Life of Timothy Green|2012|56|d||||
Hope Springs|2012|114||Meryl Streep|||
Piranha 3DD|2012|8|s x?||||
The Sessions|2012|11|||||
Cosmopolis|2012|7|||||
This Is 40|2012|88|s?||||
Contraband|2012|96|||||
The Devil Inside|2012|102|x||||
The Young and Prodigious T. S. Spivet|2013|10|||||
The Incredible Burt Wonderstone|2013|27||Jim Carrey|||
Broken City|2013|35|||||
All Is Lost|2013|14|||||
As Above, So Below|2014|42|x?||||
Ouija|2014|104|x||||
Mr. Turner|2014|25|||||
Poltergeist|2015|95|s? x||||
American Ultra|2015|30|||||
Hot Pursuit|2015|51|||||
Suffragette|2015|38||Meryl Streep|||
The Night Before|2015|52|||||
Criminal|2016|39|||||
The Light Between Oceans|2016|26|d?||||
The Boy|2016|74|x||||
Mike and Dave Need Wedding Dates|2016|77|||||
The Promise|2016|12|||||
Terrifier|2016|0|s? x?||||
Rings|2017|83|s x||||
Death Wish|2018|50|s?||||
Unfriended: Dark Web|2018|16|s x||||Unfriended,Dark Web
The Goldfinch|2019|10|||||
Just Mercy|2019|51|||||
Ava|2020|3|||||
The Hunt|2020|12|x?||||
Hillbilly Elegy|2020|0|||||
Snake Eyes|2021|40|s?||||
The Forever Purge|2021|77|s x?||||
Army of the Dead|2021|1|x||||
The Lost Daughter|2021|1|||||
Cry Macho|2021|16|||||
Sisu|2022|14|||||
Beast|2022|59|x?||||
Paw Patrol: The Mighty Movie|2023|205|a s h?||||The Mighty Movie
Ferrari|2023|44|||||
One Life|2023|56|||||
The Crow|2024|24|s? h? x?||||
Queer|2024|7|||||
It Ends with Us|2024|351|||||
The Phoenician Scheme|2025|40||Tom Hanks|||
Freakier Friday|2025|153|s d||||
Nouvelle Vague|2025|2|||||
Anaconda|2025|135|s? x?||||
Practical Magic 2|2026|106|s|Sandra Bullock|||
La bola negra|2026|54|||||
Lee Cronin's The Mummy|2026|91|s? x||||
NAZA|2026|15|||||
The Beast from 20,000 Fathoms|1953|5|x||||
The Conqueror|1956|9|||||
The Fly|1958|3|x||||
Von Ryan's Express|1965|17|||||
Harper|1966|12|||||
Point Blank|1967|9|||||
The Bride Wore Black|1968|10|||||
The Green Berets|1968|32|||||
Airport '77|1977|91|s||||
Dracula|1979|31|x||||
The Final Countdown|1980|57|||||
Endless Love|1981|32|||Tom Cruise||
Airplane II: The Sequel|1982|27|s||||Airplane II,The Sequel
The Last Unicorn|1982|6|a||||
Blue Thunder|1983|42|||||
Body Double|1984|9|x?||||
Enemy Mine|1985|12|||||
Brewster's Millions|1985|46|||||
Spies Like Us|1985|77|||||
Mona Lisa|1986|6|||||
Stakeout|1987|66|d?||||
The Blob|1988|8|x||||
Scrooged|1988|100|||||
Uncle Buck|1989|79|||||
The Rookie|1990|22|||||
Oscar|1991|24|d?||||
Red Rock West|1993|2|||||
Death and the Maiden|1994|8|||||
Village of the Damned|1995|9|x?||||
Smoke|1995|38|||||
Fear|1996|21|||||
Wishmaster|1997|16|x||||
Bulworth|1998|29|||||
Bowfinger|1999|99|||||
Mystery Men|1999|34|h?||||
The Taste of Others|2000|24|||||
Nine Queens|2000|12|||||
The Crimson Rivers|2000|60|||||
Bounce|2000|53|||||
Don't Say a Word|2001|100|||||
Undisputed|2002|15|||||
Interstella 5555: The 5tory of the 5ecret 5tar 5ystem|2003|7|a m||||Interstella 5555,The 5tory of the 5ecret 5tar 5ystem
Zatōichi|2003|34|||||
Uptown Girls|2003|45|||||
Wolf Creek|2005|48|x||||
Bug|2006|8|x||||
Asterix and the Vikings|2006|22|a||||
Hollywoodland|2006|17|||||
Nacho Libre|2006|99|h?||||
December Boys|2007|1|||||
Happy-Go-Lucky|2008|19|m?||||
Fish Tank|2009|6|m?||||
The Girl Who Kicked the Hornets' Nest|2009|44|s||||
Skyline|2010|68|||||
A Monster in Paris|2011|27|a m x?||||
Pietà|2012|4|||||
Frances Ha|2012|11|m?||||
Katy Perry: Part of Me|2012|33|m?||||Katy Perry,Part of Me
The Zero Theorem|2013|1|||Robin Williams||
Coherence|2013|0|||||
Labor Day|2013|20|||||
Metegol|2013|33|a||||
The Drop|2014|19|||||
Regression|2015|18|||||
The Transporter Refueled|2015|73|s?||||
Fire at Sea|2016|1|||||
Grimsby|2016|28|||||
A Hologram for the King|2016|12||Tom Hanks|||
Shin Godzilla|2016|83|s? x?||||
Good Time|2017|4|||||
Mary and the Witch's Flower|2017|42|a||||
Loving Pablo|2017|18|||||
Mandy|2018|2|x?||||
The Strangers: Prey at Night|2018|32|s x||||The Strangers,Prey at Night
Dragon Ball Super: Broly|2018|124|a||||Dragon Ball Super
The Man Who Killed Don Quixote|2018|2|||||
Serenity|2019|14|||||
Unhinged|2020|44|||||
Belle|2021|65|a m?||||
Major Grom: Plague Doctor|2021|4|h||||Major Grom,Plague Doctor
Orphan: First Kill|2022|46|s? x||||Orphan,First Kill
Nickel Boys|2024|3|||||
Street Fighter|2026|103|||||
Holiday Inn|1942|4|m||||
The Strange Love of Martha Ivers|1946|3|||||
Come Back, Little Sheba|1952|4|||||
Lili|1953|5|m||||
Carmen Jones|1954|10|m||||
The Last Time I Saw Paris|1954|5|||||
Broken Lance|1954|4|||||
The Egyptian|1954|4|||||
Oklahoma!|1955|7|m||||
Porgy and Bess|1959|4|m||||
The Sundowners|1960|4|||||
Exodus|1960|9|||||
One-Eyed Jacks|1961|4|||||
Taras Bulba|1962|3|||||
The Night of the Iguana|1964|12|||||
The Chase|1966|3|||||
Charly|1968|8|||||
Catch-22|1970|25|||||
The Ballad of Cable Hogue|1970|2|||||
The Hospital|1971|14|||||
The Life and Times of Judge Roy Bean|1972|17|||||
Pat Garrett and Billy the Kid|1973|11|||||
Harry and Tonto|1974|5|m?||||
Bite the Bullet|1975|11|||||
Rollerball|1975|30|||||
The Story of Adèle H.|1975|1|||||
Farewell, My Lovely|1975|2|||||
The Missouri Breaks|1976|14|||||
The Deep|1977|100|||||
The Last Waltz|1978|0|||||
An Unmarried Woman|1978|62|||||
Private Benjamin|1980|100|||||
Xanadu|1980|23|m||||
Somewhere in Time|1980|10|||||
Absence of Malice|1981|41|||||
Diner|1982|14|||||
The World According to Garp|1982|30||Robin Williams|||
Staying Alive|1983|126|s m||||
All the Right Moves|1983|17||Tom Cruise|||
The Dresser|1983|5|||||
Local Hero|1983|6|||||
A Christmas Story|1983|21|||||
Falling in Love|1984|11||Meryl Streep|||
Barfly|1987|3|||||
The Secret of My Success|1987|111|||||
Overboard|1987|27|||||
Ironweed|1987|7||Meryl Streep|||
Another Woman|1988|2|||||
See No Evil, Hear No Evil|1989|47|||||
Doc Hollywood|1991|55|||||
Ricochet|1991|22|||||
Dead Again|1991|38|||Robin Williams||
Dying Young|1991|82||Julia Roberts|||
Honeymoon in Vegas|1992|35|||||
Much Ado About Nothing|1993|43|||||
Dennis the Menace|1993|117|||||
Even Cowgirls Get the Blues|1993|2|||||
It Could Happen to You|1994|48|||||
Miracle on 34th Street|1994|46|||||
Only You|1994|20|||||
Billy Madison|1995|26|||||
A Close Shave|1995|0|a||||
Dolores Claiborne|1995|46|||||
The Crucible|1996|7|||||
Kingpin|1996|32|||||
In Love and War|1996|25||Sandra Bullock|||
Up Close & Personal|1996|101|d?||||
Hard Eight|1996|0||Samuel L. Jackson|||
Red Corner|1997|22|||||
A Life Less Ordinary|1997|15|||||
U Turn|1997|7|||||
Apt Pupil|1998|9|||||
The Waterboy|1998|190|d?||||
Primary Colors|1998|52|||||
Anywhere but Here|1999|24|||||
The Bachelor|1999|37|||||
Arlington Road|1999|41|||||
Ride with the Devil|1999|1|||||
Existenz|1999|7|x||||
Disney's The Kid|2000|110|d||||
The Gift|2000|45|x||||
Reindeer Games|2000|32|||||
Urban Legends: Final Cut|2000|39|s x||||Urban Legends,Final Cut
Intimacy|2001|3|||||
3000 Miles to Graceland|2001|19|||||
The Animal|2001|85|||||
The Tailor of Panama|2001|28|||||
The Pledge|2001|29|||||
Black Knight|2001|40|||||
Jackass: The Movie|2002|80|||||Jackass,The Movie
Half Past Dead|2002|19|||||
Secretary|2002|9|||||
The Good Girl|2002|17|||||
My Life Without Me|2003|12|||||
Cradle 2 the Grave|2003|56|m?||||
Jeepers Creepers 2|2003|63|s x||||
Agent Cody Banks 2: Destination London|2004|29|s||||Agent Cody Banks 2,Destination London
The Libertine|2005|11|||||
The Whole Ten Yards|2004|26|s||||
Wimbledon|2004|42|||||
I Heart Huckabees|2004|20|||||
Being Julia|2004|14|m?||||
Walking Tall|2004|57|||||
The Big Bounce|2004|7|||||
Guess Who|2005|103|||||
Kicking & Screaming|2005|56|||||
Hostage|2005|78|||||
Keeping Mum|2005|18|||||
Lords of Dogtown|2005|13|||||
Two for the Money|2005|30|||||
Racing Stripes|2005|91|||||
Edison|2005|4|||||
The Nativity Story|2006|46|||||
Little Man|2006|105|||||
Ultraviolet|2006|31|h?||||
The Santa Clause 3: The Escape Clause|2006|111|s d||||The Santa Clause 3,The Escape Clause
Slither|2006|13|x?||||
License to Wed|2007|70||Robin Williams|||
Black Snake Moan|2006|11|m?|Samuel L. Jackson|||
Perfect Stranger|2007|74|||||
The Hitcher|2007|25|x?||||
The Great Debaters|2007|30|||||
Food, Inc.|2008|5|||||
The Haunting in Connecticut|2009|79|x||||
The Informant!|2009|42|||||
Ninja Assassin|2009|62|||||
Land of the Lost|2009|69|||||
Brooklyn's Finest|2009|36|||||
My Life in Ruins|2009|20|||||
13|2010|4|||||
Dinner for Schmucks|2010|87|||||
Flipped|2010|4|||||
Certified Copy|2010|8|||||
Trespass|2011|10|||||
5 Days of War|2011|0|||||
A Better Life|2011|2|||||
Soul Surfer|2011|47|||||
Ruby Sparks|2012|9|||||
Lockout|2012|32|||||
Get the Gringo|2012|9|||||
Farewell, My Queen|2012|6|||||
Stolen|2012|18|||||
Arbitrage|2012|36|||||
The Broken Circle Breakdown|2012|6|||||
Paranoia|2013|17||Harrison Ford|||
Out of the Furnace|2013|16|||||
Homefront|2013|52|||||
Ride Along|2014|154|||||
My Little Pony: Equestria Girls – Rainbow Rocks|2014|0|a s m||||Equestria Girls – Rainbow Rocks
Jane Got a Gun|2015|4|||||
Scouts Guide to the Zombie Apocalypse|2015|16|x?||||
Bone Tomahawk|2015|0|x||||
Sinister 2|2015|54|s x||||
Secret in Their Eyes|2015|35||Julia Roberts|||
The Lady in the Van|2015|41|||||
Love|2015|1|||||
Before I Wake|2016|5|x||||
Everybody Wants Some!!|2016|5|||||
Race|2016|25|||||
Bastille Day|2016|15|||||
Personal Shopper|2016|4|x?||||
Song to Song|2017|2|m||||
The Foreigner|2017|145|||||
American Assassin|2017|67|||||
The Current War|2017|13|||||
Papillon|2017|10|||||
The Wife|2017|20|||||
The Upside|2017|126|||||
Tully|2018|16|||||
Mary Magdalene|2018|12|||||
Under the Silver Lake|2018|2|||||
The Sisters Brothers|2018|15|||||
Book Club|2018|106|||||
A Private War|2018|4|||||
Ma|2019|61|x||||
I Am Mother|2019|1|||||
Brightburn|2019|33|h x||||
The Farewell|2019|26|m?||||
Hustlers|2019|157|||||
The Queen's Corgi|2019|31|a||||
Arctic Dogs|2019|11|a||||
The War with Grandpa|2020|47|||||
Minamata|2020|1|||||
Those Who Wish Me Dead|2021|19|||||
Freaky|2020|18|x?||||
Over the Moon|2020|1|a m||||
Annette|2021|4|m||||
The Many Saints of Newark|2021|13|||||
Malignant|2021|35|x||||
Stillwater|2021|20|||||
Don't Breathe 2|2021|54|s x||||
Violent Night|2022|77|||||
Paws of Fury: The Legend of Hank|2022|42|a|Samuel L. Jackson|||Paws of Fury,The Legend of Hank
MaXXXine|2024|22|s x||||
Juror No. 2|2024|27|||||
Speak No Evil|2024|77|x||||
Die My Love|2025|12|||||
Eddington|2025|14|||||
Five Nights at Freddy's 2|2025|240|s x||||
The Running Man|2025|69|||||
Nobody 2|2025|43|s||||
The Long Walk|2025|63|x||||
Blue Moon|2025|3|m||||
Sirāt|2025|13|||||
Mercy|2026|55|||||
Werwulf|2026|31|x||||
Other Mommy|2026|124|x||||
Wild Horse Nine|2026|56|||||
Focker In-Law|2026|130|s||||
Ebenezer|2026|160|||||
Wildwood|2026|86|a||||
Forgotten Island|2026|80|a||||
White Zombie|1932|8|x||||
A Tree Grows in Brooklyn|1945|3|||||
Sands of Iwo Jima|1949|4|||||
Summertime|1955|4|||||
Somebody Up There Likes Me|1956|3|||||
The Train|1964|7|||||
Woodstock|1970|50|m?||||
Airport 1975|1974|103|s||||
Orca|1977|15|x||||
The Black Hole|1979|36|d||||
Krull|1983|17|||||
The Hunger|1983|12|x||||
Yentl|1983|69|m||||
Streets of Fire|1984|8|m?||||
Moscow on the Hudson|1984|25||Robin Williams|||
Tightrope|1984|48|||||
The Return of the Living Dead|1985|14|s x?||||
Subway|1985|50|||||
Young Sherlock Holmes|1985|64|||||
Critters 2: The Main Course|1988|4|s x?||||Critters 2,The Main Course
Black Rain|1989|134|||||
The 'Burbs|1989|49||Tom Hanks|||
Cadillac Man|1990|28||Robin Williams|||
The Man in the Moon|1991|3|||||
Return to the Blue Lagoon|1991|3|s||||
FernGully: The Last Rainforest|1992|33|a m|Robin Williams|||FernGully,The Last Rainforest
Wayne's World 2|1993|72|s||||
Grumpy Old Men|1993|80|||||
Renaissance Man|1994|24|d?||||
The Shadow|1994|48|h?||||
Muppet Treasure Island|1996|47|d m||||
Fierce Creatures|1997|40|||||
Oscar and Lucinda|1997|5|||||
Deuce Bigalow: Male Gigolo|1999|93|d?||||Deuce Bigalow,Male Gigolo
Help! I'm a Fish|2000|6|a m?||||
Nutty Professor II: The Klumps|2000|166|s||||Nutty Professor II,The Klumps
Hearts in Atlantis|2001|31|x||||
Monsieur Ibrahim|2003|12|||||
The Hunted|2003|46|||||
Nobody Knows|2004|2|||||
New York Minute|2004|21|||||
Derailed|2005|58|||||
The Fall|2006|4|||||
Tell No One|2006|33|||||
Man on Wire|2008|5|||||
Leatherheads|2008|41|||||
Bad Lieutenant: Port of Call New Orleans|2009|11|||||Bad Lieutenant,Port of Call New Orleans
A Perfect Getaway|2009|23|||||
Capitalism: A Love Story|2009|17|||||Capitalism,A Love Story
The Last Station|2009|21|||||
I Saw the Devil|2010|13|||||
Tucker & Dale vs. Evil|2010|5|x?||||
Take Shelter|2011|5|||||
Blitz|2011|16|||||
Sanctum|2011|109|||||
Universal Soldier: Day of Reckoning|2012|1|s||||Day of Reckoning
The Angels' Share|2012|13|||||
Diary of a Wimpy Kid: Dog Days|2012|77|s||||Dog Days
The Railway Man|2013|22|||||
The Immigrant|2013|6|||||
Lovelace|2013|2|||||
Behind the Candelabra|2013|13|||||
The Way He Looks|2014|1|||||
Calvary|2014|17|||||
Tusk|2014|2|x?||||
Left Behind|2014|27|s?||||
Vampire Academy|2014|15|x?||||
Alexander and the Terrible, Horrible, No Good, Very Bad Day|2014|101|d||||
Heist|2015|4|||||
From Afar|2015|0|||||
Far from the Madding Crowd|2015|31|||||
The Gift|2015|59|||||
Frantz|2016|6|||||
Gold|2016|15|||||
Blair Witch|2016|45|s x||||
Guardians|2017|15|h||||
Kung Fu Yoga|2017|258|s||||
Leave No Trace|2018|8|||||
Upgrade|2018|17|||||
Second Act|2018|72|||||
Les Misérables|2019|55|||||
Love and Monsters|2020|1|||||
Honest Thief|2020|33|||||
The Battle at Lake Changjin|2021|913|||||
The Mauritanian|2021|8|||||
Lyle, Lyle, Crocodile|2022|111|m||||
The Challenge|2023|23|||||
The First Omen|2024|54|s? d? x||||
Terrifier 3|2024|98|s x||||
The Three Musketeers|1948|8|||||
Broken Arrow|1950|4|||||
Bend of the River|1952|3|||||
The Band Wagon|1953|4|m||||
Guys and Dolls|1955|7|m||||
High Society|1956|8|m||||
Helen of Troy|1956|3|||||
Raintree County|1957|9|||||
The Pride and the Passion|1957|4|||||
The Music Man|1962|15|m||||
McLintock!|1963|14|||||
The V.I.P.s|1963|15|||||
Father Goose|1964|12|||||
Viva Las Vegas|1964|9|m||||
The Agony and the Ecstasy|1965|8|||||
Camelot|1967|31|m||||
To Sir, with Love|1967|42|||||
The Prime of Miss Jean Brodie|1969|3|||||
Rider on the Rain|1970|31|||||
Sisters|1972|2|x||||
Save the Tiger|1973|3|||||
Bring Me the Head of Alfredo Garcia|1974|1|||||
Tommy|1975|34|m||||
The Man Who Fell to Earth|1976|3|||||
Sinbad and the Eye of the Tiger|1977|20|||||
Piranha|1978|3|x||||
The Changeling|1980|12|x||||
The Mirror Crack'd|1980|6|||||
Ragtime|1981|21|||Samuel L. Jackson||
Heavy Metal|1981|20|a x?||||
Annie|1982|57|m||||
Death Wish II|1982|29|s||||
Honkytonk Man|1982|4|m||||
Educating Rita|1983|15|m?||||
Under the Volcano|1984|3|||||
Revenge of the Nerds|1984|41|||||
The Adventures of Buckaroo Banzai Across the 8th Dimension|1984|6|h?||||
Death Wish 3|1985|16|s||||
Code of Silence|1985|20|||||
Shoah|1985|0|||||
Vagabond|1985|8|||||
Ruthless People|1986|72|d?||||
Harry and the Hendersons|1987|50|||||
The Hard Way|1991|66|||||
Europa|1991|1|||||
New Jack City|1991|48|m?||||
Defending Your Life|1991|16||Meryl Streep|||
An American Tail: Fievel Goes West|1991|41|a s m||||An American Tail,Fievel Goes West
The Power of One|1992|3|||||
Baraka|1992|1|||||
Fearless|1993|7|||||
Striking Distance|1993|77|||||
Son of the Pink Panther|1993|20|s||||
Beethoven's 2nd|1993|118|s||||
We're Back! A Dinosaur's Story|1993|9|a m?||||
Nobody's Fool|1994|40|||||
Immortal Beloved|1994|10|m?||||
Kids|1995|20|||||
Tank Girl|1995|6|h?||||
City Hall|1996|33|||||
The Portrait of a Lady|1996|20|||||
Phenomenon|1996|152|d?||||
Homeward Bound II: Lost in San Francisco|1996|33|s d||||Homeward Bound II,Lost in San Francisco
Hamlet|1996|5||Robin Williams|||
An American Werewolf in Paris|1997|27|s x?||||
Double Team|1997|48|||||
Romy and Michele's High School Reunion|1997|29|d?||||
Vampires|1998|20|x?||||
The Rugrats Movie|1998|141|a m?||||
House on Haunted Hill|1999|65|x||||
American Outlaws|2001|14|||||
Ginger Snaps|2000|1|x||||
Keeping the Faith|2000|60|d?||||
Thomas and the Magic Railroad|2000|20|||||
Vatel|2000|0|||||
The Watcher|2000|47|||||
Tigerland|2000|0|||||
The Musketeer|2001|35|||||
Bully|2001|1|||||
Antitrust|2001|18|||||
Heist|2001|28|||||
Exit Wounds|2001|80|||||
Tomcats|2001|23|||||
The 51st State|2001|14||Samuel L. Jackson|||
Recess: School's Out|2001|44|a||||Recess,School's Out
The Emperor's Club|2002|16|||||
Divine Secrets of the Ya-Ya Sisterhood|2002|74||Sandra Bullock|||
L'Auberge espagnole|2002|33|||||
Hollywood Homicide|2003|51||Harrison Ford|||
Open Range|2003|68|d?||||
Yu-Gi-Oh! The Movie: Pyramid of Light|2004|29|a||||Yu-Gi-Oh! The Movie,Pyramid of Light
5x2|2004|4|||||
Surviving Christmas|2004|15|||||
The Prince & Me|2004|38|||||
Noel|2004|2|||Robin Williams||
A Lot like Love|2005|43|d?||||
Goal!|2005|28|d?||||
The Beat That My Heart Skipped|2005|11|||||
Assault on Precinct 13|2005|35|||||
Mrs Henderson Presents|2005|28|||||
Rent|2005|32|m||||
Cursed|2005|30|x?||||
Find Me Guilty|2006|3|||||
Stormbreaker|2006|24|||||
Flyboys|2006|18|||||
Man of the Year|2006|41||Robin Williams|||
Pathfinder|2007|31|||||
The Invisible|2007|27|x?||||
I Know Who Killed Me|2007|10|||||
The Benchwarmers|2006|65|||||
Goal II: Living the Dream|2007|8|s||||Goal II,Living the Dream
Chapter 27|2007|0|||||
The Reaping|2007|63|x||||
Nights in Rodanthe|2008|84|||||
The Accidental Husband|2008|23|||||
What Just Happened|2008|7|||||
Baby Mama|2008|64|||||
Role Models|2008|92|||||
Dark Floors|2008|1|x||||
Disaster Movie|2008|35|h?||||
Quarantine|2008|41|x||||
The Women|2008|50|||||
The Rocker|2008|7|m||||
I Love You, Beth Cooper|2009|16|||||
The Fourth Kind|2009|50|x||||
After.Life|2009|2|x||||
The Messenger|2009|2|||||
The International|2009|60|||||
Taking Woodstock|2009|10|||||
Year One|2009|62|||||
My Bloody Valentine 3D|2009|101|x||||
The Damned United|2009|4|||||
Old Dogs|2009|97|d|Robin Williams|||
Arthur 3: The War of the Two Worlds|2010|31|||||Arthur 3,The War of the Two Worlds
Tekken|2009|2|||||
Fair Game|2010|24|||||
Stone|2010|10|||||
I Spit on Your Grave|2010|1|x||||
The Illusionist|2010|6|a||||
Like Crazy|2011|4|||||
The Roommate|2011|52|||||
The Big Year|2011|7|||||
Dream House|2011|40|||||
Holy Motors|2012|4|||||
House at the End of the Street|2012|44|x||||
Adventures in Zambezia|2012|34|a|Samuel L. Jackson|||
LOL|2012|11|||||
Bel Ami|2012|8|||||
The Paperboy|2012|4|||||
Premium Rush|2012|31|||||
Red Tails|2012|50|d?||||
Playing for Keeps|2012|28|||||
The Campaign|2012|105|||||
21 & Over|2013|48|||||
Man of Tai Chi|2013|6|||||
The Physician|2013|57|||||
A Most Wanted Man|2014|36|||||
Maps to the Stars|2014|4|||||
I Origins|2014|1|||||
Step Up: All In|2014|86|s m||||Step Up
Dolphin Tale 2|2014|58|s||||
Tinker Bell and the Legend of the NeverBeast|2014|31|a s||||
Suite Française|2015|9|||||
Dragon Blade|2015|122|||||
Demolition|2015|4|||||
Eye in the Sky|2015|35|||||
Eddie the Eagle|2015|46|||||
Billy Lynn's Long Halftime Walk|2016|31|||||
Mother's Day|2016|52||Julia Roberts|||
The Big Sick|2017|56|||||
Detroit|2017|26|||||
Sahara|2017|8|a||||
Ayla: The Daughter of War|2017|16|||||Ayla,The Daughter of War
The Ritual|2017|1|x?||||
Don't Worry, He Won't Get Far on Foot|2018|4|||||
Eighth Grade|2018|14|||||
The Professor and the Madman|2019|5|||||
A Hidden Life|2019|5|||||
The Courier|2020|26|||||
Ammonite|2020|1|||||
After We Collided|2020|48|s||||
The Night House|2020|16|x||||
The Eyes of Tammy Faye|2021|3|m?||||
Women Talking|2022|9|||||
White Noise|2022|0|||||
Missing|2023|49|||||
Haunted Mansion|2023|118|s? d x?||||
Insidious: The Red Door|2023|189|s x||||The Red Door
The Iron Claw|2023|45|||||
Io capitano|2023|8|||||
'Salem's Lot|2024|1|x||||
Here|2024|16||Tom Hanks|||
The Ministry of Ungentlemanly Warfare|2024|30|||||
Night Swim|2024|55|x||||
Saving Bikini Bottom: The Sandy Cheeks Movie|2024|4|a? s?||||Saving Bikini Bottom,The Sandy Cheeks Movie
The Life of Chuck|2024|21|||||
The Watchers|2024|33|x||||
Maria|2024|25|m?||||
The Amateur|2025|96|d?||||
Den of Thieves 2: Pantera|2025|58|s||||Den of Thieves 2,Pantera
Father Mother Sister Brother|2025|8|||||
Novocaine|2025|34|||||
Eternity|2025|35|||||
Plankton: The Movie|2025|1|a s?||||Plankton,The Movie
Verity|2026|182|||||
Evil Dead Burn|2026|72|x||||
Primetime|2026|66|||||
The Further Mis-Adventures of Cliff Booth|2026|10|s|Brad Pitt|||
Jumanji: Open World|2026|141|s||||Open World
Destination Moon|1950|5|||||
Hondo|1953|4|||||
House on Haunted Hill|1958|3|x||||
The Parent Trap|1961|25|d m?||||
The Heart Is a Lonely Hunter|1968|1|||||
Shalako|1968|1|||||
Ice Station Zebra|1968|5|||||
Paint Your Wagon|1969|32|m||||
We All Loved Each Other So Much|1974|5|||||
The First Great Train Robbery|1978|13|||||
The Big Red One|1980|7|||||
Jesus|1979|4|||||
Possession|1981|1|x||||
Thief|1981|12|||||
Porky's|1981|160|||||
The Philadelphia Experiment|1984|8|||||
Return to Oz|1985|11|s d||||
Clue|1985|15|||||
The Man with One Red Shoe|1985|9||Tom Hanks|||
Maximum Overdrive|1986|7|m? x||||
Youngblood|1986|15|||||
Allan Quatermain and the Lost City of Gold|1986|4|s||||
Batteries Not Included|1987|70|||||
Near Dark|1987|3|x||||
Appointment with Death|1988|1|||||
Pumpkinhead|1988|4|x||||
The Fly II|1989|39|s x||||
Revenge|1990|27|||||
Narrow Margin|1990|11|||||
The People Under the Stairs|1991|31|x?||||
The Muppet Christmas Carol|1992|34|d m||||
Sniper|1993|19|||||
That Thing You Do!|1996|35|m?|Tom Hanks|||
Happy Together|1997|9|||||
The Avengers|1998|55|||||
Species II|1998|19|s x?||||
Metropolis|2001|4|a||||
Orange County|2002|43|||||
Down with Love|2003|40|||||
Stuck on You|2003|66|||Meryl Streep||
Secondhand Lions|2003|48|||||
A Man Apart|2003|44|||||
Beauty Shop|2005|37|s||||
Candy|2006|2|||||
Day Watch|2006|43|s x?||||
Timecrimes|2007|1|x?||||
How to Lose Friends & Alienate People|2008|19|||||
The Spirit|2008|39|h?|Samuel L. Jackson|||
Triangle|2009|1|x||||
The Limits of Control|2009|2|||||
Mother|2009|17|||||
Trollhunter|2010|4|x||||
A Turtle's Tale: Sammy's Adventures|2010|71|a||||A Turtle's Tale,Sammy's Adventures
Weekend|2011|1|||||
The Hidden Face|2011|6|||||
Killer Joe|2011|5|||||
Byzantium|2012|1|x||||
Hard to Be a God|2013|1|||||
Like Father, Like Son|2013|31|||||
The Hundred-Year-Old Man Who Climbed Out of the Window and Disappeared|2013|51|||||
Free Birds|2013|110|a||||
Miracle in Cell No. 7|2013|82|||||
Maggie|2015|2|x||||
Dragon Ball Z: Resurrection 'F'|2015|62|a||||Dragon Ball Z,Resurrection 'F'
Our Little Sister|2015|16|||||
Green Room|2015|4|m? x||||
Self/less|2015|34|||||
The Second Best Exotic Marigold Hotel|2015|89|s||||
Viking|2016|27|||||
Queen of Katwe|2016|10|d||||
Pelé: Birth of a Legend|2016|2|||||Pelé,Birth of a Legend
My Big Fat Greek Wedding 2|2016|92|s||||
Ouija: Origin of Evil|2016|82|s? x||||Ouija,Origin of Evil
A Taxi Driver|2017|87|||||
The Breadwinner|2017|4|a||||
Wolf Warrior 2|2017|870|s||||
Everything, Everything|2017|62|||||
Only the Brave|2017|26|||||
Salyut 7|2017|17|||||
The Girl in the Spider's Web|2018|35|s||||
Border|2018|2|||||
T-34|2019|37|||||
War|2019|61|||||
The Aeronauts|2019|7|||||
Countdown|2019|48|x||||
Boss Level|2020|2|||||
Lamb|2021|4|x||||
Dear Evan Hansen|2021|19|m||||
Bodies Bodies Bodies|2022|14|x?||||
Doraemon: Nobita's Little Star Wars 2021|2022|22|a||||Doraemon,Nobita's Little Star Wars 2021
KGF: Chapter 2|2022|111|s||||KGF,Chapter 2
Eden|2024|3|||||
Gulliver's Travels|1939|3|a m||||
Kings Row|1942|5|||||
The Human Comedy|1943|4|||||
Anna and the King of Siam|1946|4|||||
Joan of Arc|1948|6|||||
The Bridges at Toko-Ri|1954|5|||||
The High and the Mighty|1954|8|||||
There's No Business Like Show Business|1954|5|m||||
Magnificent Obsession|1954|5|||||
Demetrius and the Gladiators|1954|26|||||
Three Coins in the Fountain|1954|5|||||
The Man with the Golden Arm|1955|4|m?||||
Les Girls|1957|4|m||||
Heaven Knows, Mr. Allison|1957|4|||||
North to Alaska|1960|5|||||
Lover Come Back|1961|8|||||
Kiss Me, Stupid|1964|5|m?||||
The Heroes of Telemark|1965|2|||||
Invasion of Astro-Monster|1965|4|s||||
Nevada Smith|1966|6|||||
Far from the Madding Crowd|1967|4|||||
Reflections in a Golden Eye|1967|2|||||
Rachel, Rachel|1968|3|||||
Chitty Chitty Bang Bang|1968|8|m||||
Fritz the Cat|1972|90|a||||
Hitler: The Last Ten Days|1973|2|||||Hitler,The Last Ten Days
The Odessa File|1974|6|||||
The Longest Yard|1974|43|m?||||
The Wind and the Lion|1975|9|||||
Silent Movie|1976|36|||||
The Blue Bird|1976|4|||||
March or Die|1977|3|||||
California Suite|1978|43|m?||||
Watership Down|1978|4|a||||
Agatha|1979|8|||||
Gloria|1980|5|||||
Inferno|1980|2|s x||||
Altered States|1980|20|x||||
Any Which Way You Can|1980|71|s||||
Trail of the Pink Panther|1982|9|s||||
Cat People|1982|21|x||||
The Best Little Whorehouse in Texas|1982|70|m||||
Cannonball Run II|1983|56|s||||
Rhinestone|1984|21|m||||
Teen Wolf|1985|80|||||
National Lampoon's European Vacation|1985|49|s||||
King Solomon's Mines|1985|15|||||
King Kong Lives|1986|49|s x||||
Pretty in Pink|1986|40|||||
Firewalker|1986|12|||||
Shanghai Surprise|1986|2|||||
Hamburger Hill|1987|14|||||
September|1987|0|||||
Roxanne|1987|40|||||
Who's That Girl|1987|19|||||
Blue Steel|1990|8|||||
Drugstore Cowboy|1989|5|||||
Death Warrant|1990|47|||||
Night of the Living Dead|1990|6|x||||
The Two Jakes|1990|10|s||||
Avalon|1990|16|||||
I Love You to Death|1990|16|||||
Rosencrantz & Guildenstern Are Dead|1990|1|||||
White Fang|1991|41|d||||
Switch|1991|16|||||
Boomerang|1992|131|||||
Final Analysis|1992|75|||||
The Lawnmower Man|1992|32|x||||
The Mighty Ducks|1992|51|d||||
The Secret Garden|1993|40|||||
What's Love Got to Do with It|1993|61|d? m?||||
Menace II Society|1993|30|||Samuel L. Jackson||
Malice|1993|61|||||
Naked|1993|2|||||
I.Q.|1994|47|||||
Little Odessa|1994|1|||||
Guarding Tess|1994|31|||||
Rapa-Nui|1994|0|||||
North|1994|12|||||
Drop Zone|1994|64|||||
Major Payne|1995|30|||||
The Englishman Who Went up a Hill but Came down a Mountain|1995|21|||||
A Little Princess|1995|10|||||
Things to Do in Denver When You're Dead|1995|1|||||
Kiss of Death|1995|15||Samuel L. Jackson|||
Fly Away Home|1996|36|||||
The Crow: City of Angels|1996|25|s h||||The Crow,City of Angels
Jude|1996|0|||||
The Funeral|1996|1|||||
Beavis and Butt-Head Do America|1996|63|a||||
Stealing Beauty|1996|13|||||
Hellraiser: Bloodline|1996|9|s x||||Hellraiser,Bloodline
Mary Reilly|1996|13|x|Julia Roberts|||
The Pillow Book|1996|2|||||
The Juror|1996|63|||||
The Mirror Has Two Faces|1996|82|||||
Addicted to Love|1997|35|||||
Free Willy 3: The Rescue|1997|3|s||||Free Willy 3,The Rescue
Spice World|1997|56|m||||
Mrs Brown|1997|13|||||
He Got Game|1998|22|d?||||
A Simple Plan|1998|16|||||
Les Misérables|1998|14|||||
The Replacement Killers|1998|40|||||
Deep Rising|1998|11|x?||||
Jack Frost|1998|35|||||
Happiness|1998|6|||||
The Object of My Affection|1998|47|||||
The Rage: Carrie 2|1999|18|s x||||The Rage,Carrie 2
The Adventures of Elmo in Grouchland|1999|12|m||||
A Midsummer Night's Dream|1999|16|||||
Stigmata|1999|89|x||||
Tea with Mussolini|1999|46|||||
Mickey Blue Eyes|1999|54|||||
Book of Shadows: Blair Witch 2|2000|48|s x||||Book of Shadows,Blair Witch 2
The Million Dollar Hotel|2000|6|||||
The Flintstones in Viva Rock Vegas|2000|60|s?||||
Angel Eyes|2001|30|||||
Enigma|2001|16|||||
The Accidental Spy|2001|30|||||
Sex and Lucia|2001|8|||||
Rock Star|2001|19|m||||
Dirty Pretty Things|2002|14|||||
Clockstoppers|2002|39|||||
D-Tox|2002|6|||||
White Oleander|2002|21|||||
City by the Sea|2002|29|||||
In America|2002|25|||||
Eight Crazy Nights|2002|24|a m||||
Pieces of April|2003|3|||||
The Fog of War|2003|5|||||
The Station Agent|2003|9|||||
Chasing Liberty|2004|12|||||
Godsend|2004|30|x||||
The Final Cut|2004|4||Robin Williams|||
A Love Song for Bobby Long|2004|2|||||
Maria Full of Grace|2004|13|||||
Thunderbirds|2004|28|||||
Havoc|2005|0|||||
Dreamer|2005|40|||||
Ice Princess|2005|26|d||||
Stay|2005|8|||||
The Wedding Date|2005|47|||||
Chaos|2005|7|||||
Hustle & Flow|2005|24|m||||
The Science of Sleep|2006|15|||||
The Boss of It All|2006|3|||||
Stay Alive|2006|27|x||||
Southland Tales|2006|0|||||
A Guide to Recognizing Your Saints|2006|2|||||
The Condemned|2007|9|||||
The Air I Breathe|2007|3|||||
I Could Never Be Your Woman|2007|10|||||
Postal|2007|0|||||
We Own the Night|2007|55|||||
Paranoid Park|2007|4|||||
Trick 'r Treat|2007|0|x?||||
Fireflies in the Garden|2008|3||Julia Roberts|||
TransSiberian|2008|6|||||
JCVD|2008|2|||||
Last Chance Harvey|2008|32|||||
Amelia|2009|20|||||
OSS 117: Lost in Rio|2009|22|s||||OSS 117,Lost in Rio
The Cove|2009|1|||||
Spread|2009|12|||||
Sorority Row|2009|27|x||||
The Unborn|2009|76|x||||
Barney's Version|2010|12|m?||||
Gainsbourg: A Heroic Life|2010|12|m?||||Gainsbourg,A Heroic Life
The Crazies|2010|55|x||||
Going the Distance|2010|42|||||
The Beaver|2011|7|||||
You're Next|2011|27|x?||||
Step Up Revolution|2012|140|s m||||
Resident Evil: Damnation|2012|2|a s? x?||||Damnation
Here Comes the Boom|2012|73|||||
V/H/S|2012|2|x||||
Oldboy|2013|5|||Samuel L. Jackson||
The Frozen Ground|2013|6|||||
Killing Season|2013|1|||||
Delivery Man|2013|53|d?||||
Jackass Presents: Bad Grandpa|2013|152|||||Jackass Presents,Bad Grandpa
Enough Said|2013|26|||||
Veronica Mars|2014|4|s||||
Saint Laurent|2014|2|||||
Endless Love|2014|35|||||
Entourage|2015|49|s||||
Get Hard|2015|112|||||
Tangerine|2015|1|||||
Ride Along 2|2016|125|s||||
Tulip Fever|2017|9|||||
Before I Fall|2017|19|||||
Flatliners|2017|45|s x||||
Anon|2018|1|||||
Stan & Ollie|2018|29|||||
Blockers|2018|94|||||
The Guernsey Literary and Potato Peel Pie Society|2018|23|||||
The Old Man & the Gun|2018|18|||||
Unsane|2018|14|x||||
On the Basis of Sex|2018|39|||||
Overboard|2018|91|||||
Where'd You Go, Bernadette|2019|11|||||
Tolkien|2019|9|||||
Official Secrets|2019|10|||||
21 Bridges|2019|50|||||
Waiting for the Barbarians|2019|1|||||
The Empty Man|2020|5|d? x||||
My Spy|2020|10|||||
Happiest Season|2020|2|||||
I Care a Lot|2020|1|m?||||
Hamilton|2020|21|d m||||
Wolfwalkers|2020|1|a||||
Reminiscence|2021|16|||||
Respect|2021|36|m?||||
The Unforgivable|2021|0||Sandra Bullock|||
The Marksman|2021|24|||||
She Said|2022|14|||||
Bones and All|2022|15|x||||
The Color Purple|2023|69|m||||
Strays|2023|36|||||
Lee|2023|25|||||
All of Us Strangers|2023|20|||||
La chimera|2023|5|||||
Hit Man|2023|4|||||
Dream Scenario|2023|12|x?||||
Thanksgiving|2023|47|s? x||||
Mean Girls|2024|105|m||||
Small Things like These|2024|14|||||
Tarot|2024|49|x||||
September 5|2024|8|||||
Flight Risk|2025|49|||||
Black Bag|2025|44|||||
If I Had Legs I'd Kick You|2025|2|m?||||
Gabby's Dollhouse: The Movie|2025|81|a? m||||Gabby's Dollhouse,The Movie
Pillion|2025|7|||||
After the Hunt|2025|10||Julia Roberts|||
I Know What You Did Last Summer|2025|65|s x||||
The Dog Stars|2026|39|d?||||
The Social Reckoning|2026|18|s||||
Shenandoah|1965|17|||||
Hombre|1967|12|||||
Bob & Carol & Ted & Alice|1969|32|||||
Young Winston|1972|2|||||
The Stepford Wives|1975|4|x?||||
Midway|1976|100|||||
High Anxiety|1977|31|||||
Spider-Man|1977|9|h||||
Slap Shot|1977|28|||||
Every Which Way but Loose|1978|104|||||
The Rose|1979|29|m?||||
Frankenweenie|1984|11|d x?||||
Blame It on Rio|1984|19|||||
A Chinese Ghost Story|1987|4|x||||
Adventures in Babysitting|1987|34|d?||||
Maniac Cop|1988|1|x?||||
Alien Nation|1988|32|||||
Harley Davidson and the Marlboro Man|1991|7|||||
Bill & Ted's Bogus Journey|1991|38|s||||
Of Mice and Men|1992|6|||||
Toys|1992|23||Robin Williams|||
Trapped in Paradise|1994|8|||||
To Live|1994|2|||||
Angels in the Outfield|1994|50|d||||
Basquiat|1996|3|||||
One Eight Seven|1997|6||Samuel L. Jackson|||
Fathers' Day|1997|36||Robin Williams|||
Holy Smoke!|1999|4|||||
Muppets from Space|1999|22|||||
Yi Yi|2000|2|||||
The Way of the Gun|2000|13|||||
Charlotte Gray|2001|5|||||
Serving Sara|2002|20|||||
A Tale of Two Sisters|2003|1|x||||
Cold Creek Manor|2003|29|d? x||||
Yours, Mine & Ours|2005|73|||||
Hot Rod|2007|14|||||
Bronson|2008|3|||||
Appaloosa|2008|28|||||
Shutter|2008|48|x||||
Thirst|2009|14|x||||
Bright Star|2009|14|||||
The Girl Who Played with Fire|2009|67|s||||
Heartbreaker|2010|48|||||
Attack the Block|2011|6|x?||||
The Raven|2012|30|||||
Dragon Ball Z: Battle of Gods|2013|50|a||||Battle of Gods
Horns|2013|4|x?||||
Runner Runner|2013|63|||||
Legend No. 17|2013|29|||||
A Little Chaos|2014|10|||||
Muppets Most Wanted|2014|80|s d m||||
Remember|2015|4|||||
The Invitation|2015|0|x||||
Kedi|2016|5|||||
Lady Macbeth|2016|6|||||
Love & Friendship|2016|24|||||
Seoul Station|2016|2|a s? x?||||
Nine Lives|2016|58|||||
The Finest Hours|2016|52|d||||
A Ghost Story|2017|2|m?||||
The Belko Experiment|2016|11|x?||||
It Comes at Night|2017|20|x||||
CHiPs|2017|27|||||
The Son of Bigfoot|2017|47|a||||
The Art of Racing in the Rain|2019|34|||||
The King of Staten Island|2020|2|||||
Riders of Justice|2020|7|||||
Decision to Leave|2022|22|||||
Crimes of the Future|2022|5|x||||
Pearl|2022|10|s? x||||
Memory|2022|14|||||
One Piece Film: Red|2022|246|m?||||One Piece Film
Ladybug & Cat Noir: The Movie|2023|40|a h m||||Ladybug & Cat Noir,The Movie
Crime 101|2026|73|||||
Ramayana|2026|210|||||
Alexander's Ragtime Band|1938|4|m||||
49th Parallel|1941|5|||||
Ziegfeld Girl|1941|3|m||||
The Outlaw|1943|20|||||
Mr. Skeffington|1944|4|||||
The Farmer's Daughter|1947|3|||||
Life with Father|1947|6|||||
Adventures of Don Juan|1948|5|||||
The Emperor Waltz|1948|4|m||||
The Fountainhead|1949|3|||||
Annie Get Your Gun|1950|8|m||||
Father's Little Dividend|1951|5|s||||
The Glenn Miller Story|1954|12|m?||||
The Inn of the Sixth Happiness|1958|9|||||
G.I. Blues|1960|4|m||||
Sink the Bismarck!|1960|3|||||
The Comancheros|1961|4|||||
Fanny|1961|4|m?||||
The Prize|1963|4|||||
Seven Days in May|1964|4|||||
The Yellow Rolls-Royce|1964|5|||||
The Sandpiper|1965|14|||||
A Thousand Clowns|1965|2|||||
After the Fox|1966|2|||||
Hawaii|1966|34|||||
Valley of the Dolls|1967|44|||||
The War Wagon|1967|10|||||
Thoroughly Modern Millie|1967|40|m||||
The Love Bug|1968|51|d||||
100 Rifles|1969|4|||||
A Man Called Horse|1970|6|||||
Soldier Blue|1970|1|||||
Le Mans|1971|6|||||
The Anderson Tapes|1971|5|||||
Alice's Adventures in Wonderland|1972|9|m||||
Travels with My Aunt|1972|1|||||
The Great Waldo Pepper|1975|21|||||
Breakheart Pass|1975|2|||||
Stay Hungry|1976|25|||||
Goin' South|1978|7|||||
Force 10 from Navarone|1978|7|s|Harrison Ford|||
The Amityville Horror|1979|86|x||||
Dragonslayer|1981|14|d||||
Taps|1981|36||Tom Cruise|||
Nighthawks|1981|20|||||
Southern Comfort|1981|3|||||
The Osterman Weekend|1983|6|||||
Curse of the Pink Panther|1983|4|s||||
Lone Wolf McQuade|1983|12|||||
Repo Man|1984|2|||||
The Return of Godzilla|1984|14|s x||||
Purple Rain|1984|70|m||||
Agnes of God|1985|26|||||
Revolution|1985|0|||||
White Nights|1985|42|||||
Silver Bullet|1985|12|x||||
Pee-wee's Big Adventure|1985|41|||||
Jumpin' Jack Flash|1986|30|||||
The Golden Child|1986|149|x?||||
Crossroads|1986|6|m||||
Lady Jane|1986|0|||||
About Last Night|1986|39|||||
Dragnet|1987|67||Tom Hanks|||
The Whales of August|1987|1|||||
Death Wish 4: The Crackdown|1987|7|s||||Death Wish 4,The Crackdown
Creepshow 2|1987|14|s x?||||
Action Jackson|1988|20|||||
Poltergeist III|1988|14|s x||||
My Stepmother Is an Alien|1988|14|||||
Johnny Handsome|1989|7|||||
Major League|1989|75|||||
Family Business|1989|12|||||
Lord of the Flies|1990|13|||||
Quick Change|1990|15|||||
Madonna: Truth or Dare|1991|29|m?||||Madonna,Truth or Dare
L.A. Story|1991|29|||||
Career Opportunities|1991|11|||||
Problem Child 2|1991|33|s||||
Singles|1992|18|||||
Jennifer 8|1992|11|||||
The Distinguished Gentleman|1992|86|||||
Medicine Man|1992|45|||||
Radio Flyer|1992|5|||Tom Hanks||
Heaven & Earth|1993|6|||||
Point of No Return|1993|50|||||
Body of Evidence|1993|38|||||
The Dark Half|1993|11|x||||
M. Butterfly|1993|2|||||
Look Who's Talking Now!|1993|10|s||||
Intersection|1994|61|||||
Highlander III: The Sorcerer|1994|37|s||||Highlander III,The Sorcerer
Death Wish V: The Face of Death|1994|2|s||||Death Wish V,The Face of Death
A Kid in King Arthur's Court|1995|13|d||||
Jade|1995|10|||||
Just Cause|1995|63|||||
The Glimmer Man|1996|42|||||
Beautiful Thing|1996|3|||||
Before and After|1996|15||Meryl Streep|||
The Chamber|1996|22|||||
Jane Eyre|1996|5|||||
Don't Be a Menace to South Central While Drinking Your Juice in the Hood|1996|20|||||
Down Periscope|1996|38|||||
The Wings of the Dove|1997|14|||||
The Boxer|1997|16|||||
Beverly Hills Ninja|1997|38|||||
Money Talks|1997|48|||||
Buffalo '66|1998|2|||||
54|1998|17|||||
200 Cigarettes|1999|7|||||
Jakob the Liar|1999|5||Robin Williams|||
The Story of Us|1999|59|||||
Topsy-Turvy|1999|7|m||||
Go|1999|28|||||
Code Unknown|2000|0|||||
Drowning Mona|2000|16|||||
Birthday Girl|2001|16|||||
Saving Silverman|2001|26|||||
Mean Machine|2001|7|||||
Just Visiting|2001|16|||||
Valentine|2001|37|x||||
Life as a House|2001|24|||||
Glitter|2001|5|m||||
Monsoon Wedding|2001|31|||||
The Affair of the Necklace|2001|1|||||
Human Nature|2001|2|||||
Joe Dirt|2001|31|||||
Waking Life|2001|3|a?||||
Swept Away|2002|1|||||
Tuck Everlasting|2002|19|d||||
Heaven|2002|1|||||
Bad Company|2002|66|d?||||
The Wild Thornberrys Movie|2002|61|a||||
Bringing Down the House|2003|165|d?||||
Luther|2003|29|||||
Old School|2003|87|||||
Dumb and Dumberer: When Harry Met Lloyd|2003|39|s?||||Dumb and Dumberer,When Harry Met Lloyd
The Singing Detective|2003|0|m||||
Raise Your Voice|2004|15|m||||
9 Songs|2004|2|m?||||
First Daughter|2004|11|||||
A Good Woman|2004|7|||||
Catch That Kid|2004|17|||||
Bride and Prejudice|2004|25|m?||||
Ladder 49|2004|102|d?||||
Saved!|2004|10|||||
Without a Paddle|2004|73|||||
An Unfinished Life|2005|19|||||
A Sound of Thunder|2005|12|||||
Boogeyman|2005|67|x||||
Dominion: Prequel to the Exorcist|2005|0|s? x||||Dominion,Prequel to the Exorcist
The Perfect Man|2005|20|||||
Material Girls|2006|17|||||
Zoom|2006|12|h||||
Friends with Money|2006|18|||||
10 Items or Less|2006|1|||||
Breaking and Entering|2006|9|||||
American Dreamz|2006|16|m||||
The Sentinel|2006|79|||||
Another Gay Movie|2006|1|||||
DOA: Dead or Alive|2006|8|||||DOA,Dead or Alive
All the Boys Love Mandy Lane|2006|2|x||||
Freedomland|2006|15||Samuel L. Jackson|||
Venus|2006|7|||||
Half Nelson|2006|5|||||
Taxidermia|2006|0|x?||||
Factory Girl|2006|4|||||
Running with Scissors|2006|7|||||
Sleuth|2007|5|||||
2 Days in Paris|2007|20|||||
Because I Said So|2007|70|||||
Silk|2007|8|||||
Reservation Road|2007|2|||||
The Life Before Her Eyes|2007|7|||||
Evening|2007|20||Meryl Streep|||
Fred Claus|2007|98|||||
In the Land of Women|2007|18|||||
Virgin Territory|2007|5|||||
The Water Horse: Legend of the Deep|2007|104|||||The Water Horse,Legend of the Deep
Cadillac Records|2008|9|m||||
One Missed Call|2008|46|x||||
Semi-Pro|2008|44|||||
Mad Money|2008|26|||||
Frozen River|2008|6|||||
Nick & Norah's Infinite Playlist|2008|34|m?||||
Adam|2009|3|||||
Imagine That|2009|23|||||
Carriers|2009|6|x||||
Cirque du Freak: The Vampire's Assistant|2009|39|||||Cirque du Freak,The Vampire's Assistant
Universal Soldier: Regeneration|2009|1|s||||Regeneration
The Last House on the Left|2009|45|x||||
All Good Things|2010|2|||||
The Ward|2010|5|x||||
My Soul to Take|2010|22|x||||
London Boulevard|2010|5|||||
You Again|2010|32|d?||||
Greenberg|2010|7|||||
Black Death|2010|0|x?||||
Ramona and Beezus|2010|27|||||
The Killer Inside Me|2010|4|||||
Machine Gun Preacher|2011|3|||||
Friends with Kids|2011|13|||||
Kill the Irishman|2011|1|||||
Ironclad|2011|5|||||
Our Idiot Brother|2011|26|||||
Young Adult|2011|23|||||
Quartet|2012|60|m?||||
Bachelorette|2012|12|||||
One for the Money|2012|38|||||
Europa Report|2013|0|||||
Hummingbird|2013|13|||||
The Angriest Man in Brooklyn|2014|1||Robin Williams|||
She's Funny That Way|2014|6|||||
True Story|2015|5|||||
The Cobbler|2014|6|||||
Get On Up|2014|33|m||||
Cake|2014|3|||||
Big Game|2014|8||Samuel L. Jackson|||
The Salt of the Earth|2014|4|||||
Theeb|2014|1|||||
Danny Collins|2015|11|m?||||
Project Almanac|2015|33|||||
Absolutely Anything|2015|6||Robin Williams|||
A Walk in the Woods|2015|38|||||
Equals|2015|2|||||
Love the Coopers|2015|44|||||
The Lazarus Effect|2015|38|x||||
Midnight Special|2016|8|||||
Genius|2016|6|||||
The Forest|2016|40|x||||
Whiskey Tango Foxtrot|2016|25|||||
American Honey|2016|2|||||
Miracles from Heaven|2016|74|||||
Bad Santa 2|2016|24|s||||
A United Kingdom|2016|14|||||
The Autopsy of Jane Doe|2016|6|x||||
The Shack|2017|97|||||
The Man with the Iron Heart|2017|4|||||
The Nut Job 2: Nutty by Nature|2017|69|a s||||The Nut Job 2,Nutty by Nature
Stronger|2017|8|||||
The Party|2017|6|||||
The Other Side of Hope|2017|3|||||
Disobedience|2017|8|||||
The Miseducation of Cameron Post|2018|2|||||
Gringo|2018|11|||||
Escape Plan 2: Hades|2018|18|s||||Escape Plan 2
The Spy Who Dumped Me|2018|75|||||
Ben Is Back|2018|13||Julia Roberts|||
The Hate U Give|2018|35|||||
Destroyer|2018|6|||||
Climax|2018|2|m? x||||
Mile 22|2018|66|||||
Peppermint|2018|54|||||
The Aftermath|2019|9|||||
Ip Man 4: The Finale|2019|193|s||||Ip Man 4,The Finale
The Rhythm Section|2020|6|||||
Run|2020|5|x||||
Brahms: The Boy II|2020|20|x||||Brahms,The Boy II
Songbird|2020|1|||||
Antlers|2021|19|x||||
Wrong Turn|2021|5|s? x||||
Cyrano|2021|6|m||||
Matilda the Musical|2022|37|s? m||||
Golda|2023|8|||||
Infinity Pool|2023|5|x||||
Kandahar|2023|9|||||
Dumb Money|2023|21|||||
Sing Sing|2023|5|||||
Harold and the Purple Crayon|2024|32|||||
Death of a Unicorn|2025|16|x?||||
A Big Bold Beautiful Journey|2025|20|||||
Drop|2025|29|||||
The Smashing Machine|2025|21|||||
Until Dawn|2025|54|s? x||||
Roofman|2025|35|||||
I Swear|2025|16|||||
How to Make a Killing|2026|22|||||
War Machine|2026|0|||||
The Brothers Karamazov|1958|5|||||
Bonjour Tristesse|1958|13|||||
Hell in the Pacific|1968|3|||||
Vanishing Point|1971|12|||||
Big Jake|1971|8|||||
Silver Streak|1976|51|||||
Blue Collar|1978|6|||||
F.I.S.T.|1978|28|||||
Coma|1978|50|x||||
The Concorde... Airport '79|1979|65|s||||
Game of Death II|1980|0|s||||
Alligator|1980|6|x||||
My Dinner with Andre|1981|5|||||
Fire and Ice|1983|1|a||||
Silent Night, Deadly Night|1984|2|x||||
Once Bitten|1985|10|x?|Jim Carrey|||
The Emerald Forest|1985|24|||||
At Close Range|1986|2|||||
The Clan of the Cave Bear|1986|2|||||
Without a Clue|1988|8|||||
Vampire's Kiss|1988|1|||||
Say Anything...|1989|22|||||
I Come in Peace|1990|4|||||
Romper Stomper|1992|3|||||
3 Ninjas|1992|29|d?||||
Eat Drink Man Woman|1994|24|||||
Exotica|1994|4|||||
Fallen Angels|1995|8|||||
Murder in the First|1995|30|||||
Screamers|1995|6|x||||
Mighty Morphin Power Rangers: The Movie|1995|66|h?||||Mighty Morphin Power Rangers,The Movie
All Dogs Go to Heaven 2|1996|9|a s m||||
The Visitors II: The Corridors of Time|1998|66|s||||The Visitors II,The Corridors of Time
Venus Beauty Institute|1999|7|||||
Freddy Got Fingered|2001|14|||||
Rollerball|2002|26|||||
Taxi|2004|71|||||
The Proposition|2005|5|||||
Tom-Yum-Goong|2005|27|||||
The Shaggy Dog|2006|87|d||||
Jackass Number Two|2006|85|||||
Evangelion: 1.0 You Are (Not) Alone|2007|20|s?||||Evangelion,1.0 You Are (Not) Alone
Death Defying Acts|2007|8|||||
Waitress|2007|22|||||
A Cat in Paris|2010|3|a||||
Animals United|2010|2|a||||
Monsters|2010|4|x||||
The Last Exorcism|2010|70|x||||
Little Big Soldier|2010|30|||||
Gambit|2012|14|||||
To the Wonder|2012|3|||||
Red Lights|2012|14|x?||||
The Congress|2013|0|a?||||
Free Fall|2013|1|||||
This Is Where I Leave You|2014|41|||||
Men, Women & Children|2014|2|||||
The Best of Me|2014|41|||||
The Assassin|2015|12|||||
Paul Blart: Mall Cop 2|2015|107|s||||Mall Cop 2
I Am Not Your Negro|2016|10|||Samuel L. Jackson||
Colossal|2016|4|||||
Batman: The Killing Joke|2016|4|a h||||The Killing Joke
Panfilov's 28 Men|2016|6|||||
Leatherface|2017|2|s? x||||
Revenge|2017|1|x?||||
Hostiles|2017|37|||||
High Life|2018|3|x||||
Overlord|2018|42|x?||||
They Shall Not Grow Old|2018|22|||||
Earwig and the Witch|2020|1|a||||
Pig|2021|5|||||
Official Competition|2021|5|||||
Three Thousand Years of Longing|2022|20|||||
The Teachers' Lounge|2023|5|||||
Presence|2024|11|x?||||
Together|2025|35|x?||||
Teenage Sex and Death at Camp Miasma|2026|9|x?||||
Iron Lung|2026|51|x||||
Arch of Triumph|1948|4|||||
Across the Wide Missouri|1951|5|||||
The Prisoner of Zenda|1952|6|||||
The Silver Chalice|1954|3|||||
I'll Cry Tomorrow|1955|8|||||
Love Me or Leave Me|1955|6|m||||
The Tall Men|1955|12|||||
The Teahouse of the August Moon|1956|9|||||
The Wings of Eagles|1957|4|||||
Pal Joey|1957|7|m||||
Some Came Running|1958|6|||||
A Hole in the Head|1959|5|||||
Blue Hawaii|1961|4|m||||
Fun in Acapulco|1963|3|m||||
Donovan's Reef|1963|7|||||
What a Way to Go!|1964|11|||||
Hush...Hush, Sweet Charlotte|1964|4|x||||
Lost Command|1966|1|||||
King Kong Escapes|1967|1|||||
Bandolero!|1968|12|||||
Isadora|1968|1|m?||||
Mayerling|1968|15|||||
Tell Them Willie Boy Is Here|1969|2|||||
The Secret of Santa Vittoria|1969|6|m?||||
Chisum|1970|6|||||
Boxcar Bertha|1972|1|||||
The Cowboys|1972|19|||||
Butterflies Are Free|1972|7|||||
Breezy|1973|0|||||
Voyage of the Damned|1976|2|||||
Looking for Mr. Goodbar|1977|22|||||
Demon Seed|1977|2|x||||
Breaker! Breaker!|1977|12|||||
Eyes of Laura Mars|1978|20|x||||
Escape to Athena|1979|1|||||
Bloodline|1979|8|||||
The Black Stallion|1979|38|||||
The Long Riders|1980|16|||||
Inchon|1981|5|||||
Grease 2|1982|15|s m||||
Lookin' to Get Out|1982|1|||||
Still of the Night|1982|6||Meryl Streep|||
The Man with Two Brains|1983|10|x?||||
Against All Odds|1984|22|||||
The River|1984|12|||||
Jagged Edge|1985|40|||||
The Falcon and the Snowman|1985|17|||||
King David|1985|5|||||
Invasion U.S.A.|1985|18|||||
Volunteers|1985|20||Tom Hanks|||
The Trip to Bountiful|1985|8|||||
The Morning After|1986|25|||||
Deadly Friend|1986|9|x||||
Pirates|1986|2|||||
When the Wind Blows|1986|0|a||||
Withnail and I|1987|2|||||
The Monster Squad|1987|4|x?||||
The Hidden|1987|10|x?||||
Ishtar|1987|14|m?||||
Running on Empty|1988|3|||||
The Serpent and the Rainbow|1988|20|x||||
Hairspray|1988|8|m?||||
Harlem Nights|1989|61|||||
Valmont|1989|1|||||
Wild Orchid|1989|11|||||
Roger & Me|1989|7|||||
The Hot Spot|1990|1|||||
Three Men and a Little Lady|1990|72|s d?||||
Henry & June|1990|12|||||
Mountains of the Moon|1990|4|||||
Delta Force 2: The Colombian Connection|1990|7|s||||Delta Force 2,The Colombian Connection
Paris Is Burning|1990|4|||||
King Ralph|1991|52|||||
Mortal Thoughts|1991|19|||||
Robin Hood|1991|23|||||
Toy Soldiers|1991|15|||||
Billy Bathgate|1991|16|d?||||
Other People's Money|1991|26|||||
Encino Man|1992|41|||||
Orlando|1992|13|||||
Peter's Friends|1992|7|||||
Unlawful Entry|1992|57|||||
Man Trouble|1992|4|||||
Body Snatchers|1993|0|x||||
Faraway, So Close!|1993|1|s||||
Boxing Helena|1993|2|||||
Swing Kids|1993|6|m?||||
Deadfall|1993|0|||||
The Thing Called Love|1993|1|m|Sandra Bullock|||
Poetic Justice|1993|28|||||
Bad Girls|1994|23|||||
Once Were Warriors|1994|7|||||
No Escape|1994|22|||||
When a Man Loves a Woman|1994|119|d?||||
The Paper|1994|48|||||
The Chase|1994|8|||||
Heavyweights|1995|18|d||||
Beyond the Clouds|1995|3|||||
The Indian in the Cupboard|1995|36|||||
The Prophecy|1995|16|x||||
Devil in a Blue Dress|1995|22|||||
Blood and Wine|1996|1|||||
The Island of Dr. Moreau|1996|50|x?||||
Feeling Minnesota|1996|3|||||
Head Above Water|1996|0|||||
The Adventures of Pinocchio|1996|15|||||
Grosse Pointe Blank|1997|31|||||
Smilla's Sense of Snow|1997|23|||||
Orgazmo|1997|1|h?||||
Vegas Vacation|1997|36|s||||
Jungle 2 Jungle|1997|60|d||||
Nothing to Lose|1997|44|d?||||
The Borrowers|1997|54|||||
Ever After|1998|98|||||
Twilight|1998|15|||||
Hope Floats|1998|82||Sandra Bullock|||
Hilary and Jackie|1998|4|m?||||
Hard Rain|1998|20|||||
Simon Birch|1998|18||Jim Carrey|||
The Mighty|1998|6|||||
Varsity Blues|1999|54|||||
Flawless|1999|4|||||
Detroit Rock City|1999|6|m?||||
Instinct|1999|34|d?||||
The Skulls|2000|51|||||
The Art of War|2000|40|||||
The Replacements|2000|50|||||
The Golden Bowl|2000|6|||||
The Hole|2001|8|||||
Replicant|2001|1|||||
Lost and Delirious|2001|0|||||
One Night at McCool's|2001|14|||||
Domestic Disturbance|2001|54|||||
Someone Like You|2001|39|||||
L.I.E.|2001|2|||||
Trapped|2002|13|||||
Boat Trip|2002|15|||||
Gerry|2002|0|||||
Like Mike|2002|62|||||
A Touch of Spice|2003|10|||||
Calendar Girls|2003|93|d?||||
Saints and Soldiers|2004|1|||||
Open Water|2003|56|x?||||
Saw|2004|104|x||||
Rugrats Go Wild|2003|55|a s m?||||
Paparazzi|2004|16|||||
The Perfect Score|2004|11|||||
Friday Night Lights|2004|62|||||
Welcome to Mooseport|2004|15|||||
Envy|2004|14|||||
The Door in the Floor|2004|7|||||
Clifford's Really Big Movie|2004|3|a||||
Get Rich or Die Tryin'|2005|46|m?||||
The Mistress of Spices|2006|1|||||
BloodRayne|2005|4|s? x?||||
The Three Burials of Melquiades Estrada|2005|14|||||
Dark Water|2005|50|d? x||||
Breakfast on Pluto|2005|4|||||
Deuce Bigalow: European Gigolo|2005|45|s||||European Gigolo
London|2005|0|||||
Little Manhattan|2005|1|||||
Harsh Times|2005|6|||||
The Contract|2006|6|||||
Invincible|2006|58|d||||
Seraphim Falls|2006|1|||||
Last Holiday|2006|43|||||
Funny Games|2007|8|||||
Meet Bill|2007|0|||||
The Hunting Party|2007|8|||||
Shine a Light|2008|16|||||
Far Cry|2008|1|||||
Day of the Dead|2008|0|x||||
Fireproof|2008|34|||||
Elegy|2008|15|||||
Miss Pettigrew Lives for a Day|2008|17|m?||||
Whiteout|2009|18|||||
Whip It|2009|17|||||
Outlander|2008|7|x?||||
Chéri|2009|9|||||
Youth in Revolt|2009|20|||||
Valhalla Rising|2009|1|||||
Fame|2009|77|m?||||
Horsemen|2009|2|x||||
The Grudge 3|2009|2|s x||||
Garfield's Pet Force|2009|11|a h?||||
The Runaways|2010|5|m||||
Takers|2010|69|||||
Frozen|2010|4|x||||
Welcome to the Rileys|2010|0|||||
Twelve|2010|3|||||
Last Night|2010|8|||||
A Very Harold & Kumar 3D Christmas|2011|36|s||||
Setup|2011|2|||||
The Dilemma|2011|70|||||
Something Borrowed|2011|60|||||
The Deep Blue Sea|2011|3|||||
The Human Centipede 2 (Full Sequence)|2011|0|s x||||
Black Gold|2011|6|||||
Sleep Tight|2011|9|||||
The Company You Keep|2012|20|||||
Big Miracle|2012|25|||||
Seeking a Friend for the End of the World|2012|10|||||
Stand Up Guys|2012|6|||||
So Undercover|2012|2|||||
The Five-Year Engagement|2012|54|||||
Hannah Arendt|2012|7|||||
The Possession|2012|83|x||||
Stuck in Love|2012|1|||||
Trance|2013|24|||||
Chinese Puzzle|2013|17|s||||
Fruitvale Station|2013|17|||||
Blackfish|2013|2|||||
I Spit on Your Grave 2|2013|1|s x||||
Yves Saint Laurent|2014|21|||||
Stonehearst Asylum|2014|3|x||||
Love & Mercy|2014|29|m||||
The Salvation|2014|0|||||
13 Sins|2014|1|x?||||
99 Homes|2014|2|||||
Draft Day|2014|30|||||
The Woman in Black: Angel of Death|2014|49|s x||||The Woman in Black,Angel of Death
Dark Places|2015|5|||||
Survivor|2015|4|||||
McFarland, USA|2015|46|d||||
Sisters|2015|106|||||
Ricki and the Flash|2015|41||Meryl Streep|||
Freeheld|2015|2|||||
Grandma|2015|7|||||
Tale of Tales|2015|6|x||||
Blood Father|2016|7|||||
The Whole Truth|2016|2|||||
Yoga Hosers|2016|0|x?||||
Risen|2016|47|||||
The Boss|2016|79|||||
The Infiltrator|2016|22|||||
USS Indianapolis: Men of Courage|2016|2|||||USS Indianapolis,Men of Courage
Fifty Shades of Black|2016|22|||||
Maudie|2016|10|||||
The Bye Bye Man|2017|31|x||||
Hot Summer Nights|2017|0|||||
Boyka: Undisputed|2016|0|s||||Boyka,Undisputed
The Zookeeper's Wife|2017|26|||||
Girls Trip|2017|141|||||
Ingrid Goes West|2017|3|||||
Woody Woodpecker|2017|15|a?||||
Please Stand By|2017|0|||||
The Happytime Murders|2018|28|||||
White Boy Rick|2018|26|||||
Tag|2018|78|||||
Dragged Across Concrete|2018|1|||||
The Professor|2018|4|||||
The Front Runner|2018|3|||||
Rafiki|2018|0|||||
Greta|2018|19|||||
Harriet|2019|44|||||
The Kid Who Would Be King|2019|32|||||
The Informer|2019|3|||||
47 Meters Down: Uncaged|2019|48|s x||||47 Meters Down,Uncaged
Lucy in the Sky|2019|0|||||
The Grudge|2019|50|s x||||
Like a Boss|2020|30|||||
Escape from Pretoria|2020|2|||||
Rifkin's Festival|2020|2|||||
Bigfoot Family|2020|11|a s||||
100% Wolf|2020|10|a||||
Voyagers|2021|4|||||
Eiffel|2021|14|||||
Locked Down|2021|0|||||
After We Fell|2021|22|s||||
Terrifier 2|2022|16|s x?||||
See How They Run|2022|22|||||
Father Stu|2022|22|||||
Speak No Evil|2022|0|x||||
The Invitation|2022|38|x||||
The Last Voyage of the Demeter|2023|22|x?||||
The Boogeyman|2023|82|d? x||||
Miller's Girl|2024|1|||||
The Order|2024|2|||||
Warfare|2025|35|||||
Springsteen: Deliver Me from Nowhere|2025|45|d? m||||Springsteen,Deliver Me from Nowhere
Bring Her Back|2025|39|x||||
Downton Abbey: The Grand Finale|2025|108|s||||The Grand Finale
Klara and the Sun|2026|3|||||
Greenland 2: Migration|2026|45|s||||Greenland 2,Migration
Shelter|2026|55|||||
Ready or Not 2: Here I Come|2026|43|s x?||||Ready or Not 2,Here I Come
The Debut|2026|10|m?||||
The Knack ...and How to Get It|1965|2|||||
State of Siege|1972|8|||||
The Heartbreak Kid|1972|6|||||
The Yakuza|1974|2|||||
New Fist of Fury|1976|0|s||||
Meteor|1979|8|||||
Breaker Morant|1980|5|||||
Buddy Buddy|1981|7|||||
True Confessions|1981|13|||||
White Dog|1982|0|x||||
The Beastmaster|1982|14|||||
The Keep|1983|4|x||||
Runaway|1984|7|||||
Sheena|1984|6|h?||||
Mishima: A Life in Four Chapters|1985|1|d?||||Mishima,A Life in Four Chapters
Earth Girls Are Easy|1988|4|m|Jim Carrey|||
Tucker: The Man and His Dream|1988|20|d?||||Tucker,The Man and His Dream
Shirley Valentine|1989|38|||||
Ju Dou|1990|2|||||
Memphis Belle|1990|27|||||
Dragon Ball Z: Broly – The Legendary Super Saiyan|1993|22|a||||Broly – The Legendary Super Saiyan
Darr|1993|3|||||
Double Dragon|1994|4|||||
The Scarlet Letter|1995|35|||||
The Substitute|1996|15|||||
Buena Vista Social Club|1999|23|m?||||
Vampire Hunter D: Bloodlust|2000|0|x?||||Vampire Hunter D,Bloodlust
Chopper|2000|7|||||
Happening|2021|2|||||
Kung Pow! Enter the Fist|2002|17|||||
The Importance of Being Earnest|2002|17|||||
The Guru|2002|24|||||
The Crime of Padre Amaro|2002|27|||||
Barbershop|2002|77|||||
Alex & Emma|2003|15|||||
Birth|2004|24|||||
Grizzly Man|2005|4|||||
Peaceful Warrior|2006|4|||||
Fur|2006|2|||||
Loving Annabelle|2006|4|||||
Death Note|2006|31|x||||
Pulse|2006|30|x||||
Teeth|2007|2|x?||||
Angus, Thongs and Perfect Snogging|2008|15|||||
Batman: Gotham Knight|2008|8|a s? h||||Gotham Knight
Hannah Montana & Miley Cyrus: Best of Both Worlds Concert|2008|71|d||||Hannah Montana & Miley Cyrus,Best of Both Worlds Concert
Evangelion: 2.0 You Can (Not) Advance|2009|44|||||2.0 You Can (Not) Advance
Senna|2010|11|||||
Black Bread|2010|4|||||
Furry Vengeance|2010|39|||||
Shaolin|2011|33|||||
The Devil's Double|2011|5|||||
Headhunters|2011|16|||||
Rec 3: Genesis|2012|10|s x||||Rec 3,Genesis
Into the White|2012|1|||||
Legends of Oz: Dorothy's Return|2013|22|a m||||Legends of Oz,Dorothy's Return
Force Majeure|2014|4|||||
While We're Young|2014|18|||||
The Voices|2014|2|x?||||
Viy|2014|39|x||||
Afterimage|2016|1|||||
A Street Cat Named Bob|2016|18|||||
Collide|2016|7|||||
In This Corner of the World|2016|24|||||
Keeping Up with the Joneses|2016|30|||||
Flight Crew|2016|29|||||
Surf's Up 2: WaveMania|2017|1|a s||||Surf's Up 2,WaveMania
Kursk|2018|7|||||
The Golden Glove|2019|1|x||||
The Truth|2019|5|||||
My Little Pony: A New Generation|2021|4|a||||A New Generation
Evangelion: 3.0+1.0 Thrice Upon a Time|2021|96|a s||||3.0+1.0 Thrice Upon a Time
Operation Mincemeat|2021|16|||||
The Vault|2021|9|||||
Blacklight|2022|16|||||
All the Beauty and the Bloodshed|2022|2|||||
Dragon Ball Super: Super Hero|2022|102|a h?||||Super Hero
Arco|2025|5|a||||
Colony|2026|57|x?||||
Boom Town|1940|5|||||
Reap the Wild Wind|1942|4|||||
Road to Morocco|1942|4|m||||
Passage to Marseille|1944|4|||||
Blood on the Sun|1945|3|||||
Green Dolphin Street|1947|7|||||
Treasure Island|1950|4|d||||
Neptune's Daughter|1949|6|m||||
Royal Wedding|1951|4|m||||
The Great Caruso|1951|9|m?||||
The World in His Arms|1952|3|||||
Scaramouche|1952|7|||||
With a Song in My Heart|1952|3|m||||
The Bad Seed|1956|4|x||||
The Sun Also Rises|1957|4|||||
Indiscreet|1958|8|||||
A Patch of Blue|1965|7|||||
Operation Crossbow|1965|4|||||
Lord Jim|1965|5|||||
The Appaloosa|1966|1|||||
Billion Dollar Brain|1967|2|s||||
The Boston Strangler|1968|18|||||
The Devil's Brigade|1968|8|||||
The Undefeated|1969|8|||||
The Great White Hope|1970|9|||||
The Last Valley|1971|1|||||
On a Clear Day You Can See Forever|1970|14|m||||
Macbeth|1971|1|||||
Blacula|1972|2|x||||
The Paper Chase|1973|4|||||
Bread and Chocolate|1974|2|||||
Funny Lady|1975|40|s m||||
Shivers|1975|5|x||||
The Adventure of Sherlock Holmes' Smarter Brother|1975|20|m||||
Buffalo Bill and the Indians, or Sitting Bull's History Lesson|1976|7|||||
Futureworld|1976|4|s||||
Lipstick|1976|8|||||
3 Women|1977|2|||||
Bobby Deerfield|1977|9|||||
Attack of the Killer Tomatoes|1978|4|m x?||||
Damien – Omen II|1978|35|s x||||
The Buddy Holly Story|1978|14|m?||||
The Brood|1979|5|x||||
The Frisco Kid|1979|9||Harrison Ford|||
Beyond the Poseidon Adventure|1979|2|s||||
Prom Night|1980|15|x||||
Mommie Dearest|1981|25|||||
Fort Apache, The Bronx|1981|65|||||
Deadly Blessing|1981|8|x||||
To Be or Not to Be|1983|13|||||
The Pope of Greenwich Village|1984|7|||||
Breakin'|1984|39|m||||
The Times of Harvey Milk|1984|0|||||
The Protector|1985|11|||||
Cat's Eye|1985|13|x?||||
Fletch|1985|59|||||
Down and Out in Beverly Hills|1986|62|d?||||
Lucas|1986|8|||||
Power|1986|4|||||
La Bamba|1987|54|m?||||
Less than Zero|1987|12|||Brad Pitt||
The Fourth Protocol|1987|12|||||
Black Widow|1987|25|||||
Big Business|1988|40|d?||||
The Seventh Sign|1988|19|x||||
The Beast|1988|0|||||
Cocoon: The Return|1988|25|s||||Cocoon,The Return
The Great Outdoors|1988|44|||||
The Presidio|1988|51|||||
The Package|1989|11|||||
Tales from the Darkside: The Movie|1990|16|s x?||||Tales from the Darkside,The Movie
Fire Birds|1990|15|d?||||
Q & A|1990|11|||||
Pacific Heights|1990|55|x||||
The Freshman|1990|22|||||
Nothing but Trouble|1991|8|x?||||
Grand Canyon|1991|41|||||
Knight Moves|1992|32|||||
Juice|1992|20|||Samuel L. Jackson||
Love Potion No. 9|1992|1||Sandra Bullock|||
Sidekicks|1992|17|||||
Raising Cain|1992|37|||||
Amos & Andrew|1993|10||Samuel L. Jackson|||
Sommersby|1993|140|||||
Six Degrees of Separation|1993|6||Will Smith|||
Wrestling Ernest Hemingway|1993|0||Sandra Bullock|||
So I Married an Axe Murderer|1993|27|||||
Needful Things|1993|15|x||||
Once Upon a Forest|1993|7|a m||||
Priest|1994|6|||||
Threesome|1994|15|||||
The Last Seduction|1994|6|||||
The Last Supper|1995|0|||||
Boys on the Side|1995|47|||||
Ulysses' Gaze|1995|0|||||
Grumpier Old Men|1995|72|s||||
Fluke|1995|4|||Samuel L. Jackson||
Beyond Rangoon|1995|15|||||
Empire Records|1995|0|||||
Diabolique|1996|52|||||
Harriet the Spy|1996|27|||||
Foxfire|1996|0|||||
Two If by Sea|1996|21||Sandra Bullock|||
Bent|1997|0|||||
Private Parts|1997|41|||||
Dobermann|1997|6|||||
Mr. Magoo|1997|29|d||||
Metro|1997|74|d?||||
A Civil Action|1998|56|d?||||
Dangerous Beauty|1998|5|||||
BASEketball|1998|7|||||
Mafia!|1998|30|d?||||
Knock Off|1998|44|||||
Holy Man|1998|27|d?||||
Three to Tango|1999|11|||||
Drop Dead Gorgeous|1999|11|||||
Dudley Do-Right|1999|10|||||
Stir of Echoes|1999|23|x||||
East Is East|1999|30|||||
Idle Hands|1999|4|x?||||
Simply Irresistible|1999|4|||||
The Yards|2000|2|||||
The Contender|2000|22|||||
Dr. T & the Women|2000|23|||||
Boiler Room|2000|28|||||
Rugrats in Paris: The Movie|2000|103|a s||||Rugrats in Paris,The Movie
The Grey Zone|2001|1|||||
Hardball|2001|44|||||
Christmas Carol: The Movie|2001|0|a||||Christmas Carol,The Movie
Head over Heels|2001|13|||||
Sugar & Spice|2001|17|||||
Death to Smoochy|2002|8||Robin Williams|||
Ararat|2002|3|||||
Swimfan|2002|34|||||
Avenging Angelo|2002|1|||||
Derailed|2002|0|||||
The New Guy|2002|31|||||
Jonah: A VeggieTales Movie|2002|26|a m||||Jonah,A VeggieTales Movie
Darkness Falls|2003|48|x?||||
View from the Top|2003|20|||||
Ghosts of the Abyss|2003|29|d||||
My Boss's Daughter|2003|18|||||
Enduring Love|2004|2|||||
Dirty Dancing: Havana Nights|2004|28|s? m||||Dirty Dancing,Havana Nights
Head in the Clouds|2004|4|||||
Sleepover|2004|10|||||
Blueberry|2004|6|x?||||
Metallica: Some Kind of Monster|2004|2|m?||||Metallica,Some Kind of Monster
Miracle|2004|64|d||||
Where the Truth Lies|2005|4|||||
Alone in the Dark|2005|13|x?||||
Cry Wolf|2005|32|x||||
The Great Raid|2005|11|||||
The Hoax|2006|12|||||
Running Scared|2006|10|||||
The Butterfly Effect 2|2006|1|s||||
Hatchet|2006|0|x?||||
The Death and Life of Bobby Z|2007|0|||||
The Jane Austen Book Club|2007|7|||||
The Visitor|2007|18|||||
Shelter|2007|0|||||
Margot at the Wedding|2007|3|||||
Wristcutters: A Love Story|2006|0|||||Wristcutters,A Love Story
Swing Vote|2008|18|d?||||
Management|2008|2|||||
The Ruins|2008|23|x?||||
The Secret of Moonacre|2008|7|||||
Max Manus: Man of War|2008|15|||||Max Manus,Man of War
Little Ashes|2008|1|||||
Garfield's Fun Fest|2008|3|a s||||
The Pirates Who Don't Do Anything: A VeggieTales Movie|2007|13|a m?||||The Pirates Who Don't Do Anything,A VeggieTales Movie
Crossing Over|2009|4||Harrison Ford|||
Paper Man|2009|0|||||
The Joneses|2009|7|||||
Street Fighter: The Legend of Chun-Li|2009|13|s?||||Street Fighter,The Legend of Chun-Li
Away We Go|2009|15|||||
The Descent Part 2|2009|7|s x?||||
Polytechnique|2009|1|||||
The Girlfriend Experience|2009|1|||||
Even the Rain|2010|6|||||
It's Kind of a Funny Story|2010|6|||||
Sarah's Key|2010|25|||||
Tinker Bell and the Great Fairy Rescue|2010|11|a s||||
Beverly Hills Chihuahua 2|2011|30|s||||
Seeking Justice|2011|14|||||
Hysteria|2011|15|||||
360|2011|4|||||
A Little Bit of Heaven|2011|1|||||
Take Me Home Tonight|2011|7|||||
Twixt|2011|1|x||||
Freelancers|2012|0|||||
Upside Down|2012|22|||||
Gone|2012|18|||||
Passion|2012|1|||||
Parental Guidance|2012|120|||||
Emperor|2012|15|||||
Dead Man Down|2013|20|||||
The Canyons|2013|0|||||
Empire State|2013|0|||||
Adoration|2013|1|||||
Zulu|2013|3|||||
Walking with Dinosaurs|2013|126|a?||||
Belle|2013|16|m?||||
How I Live Now|2013|1|||||
White Bird in a Blizzard|2014|0|||||
Outcast|2014|5|||||
God's Not Dead|2014|65|||||
Walk of Shame|2014|8|||||
Tammy|2014|100|||||
Before We Go|2014|0|||||
X+Y|2014|1|||||
Maya the Bee|2014|30|a||||
Slow West|2015|1|||||
Jem and the Holograms|2015|2|m||||
The Stanford Prison Experiment|2015|1|||||
Paranormal Activity: The Ghost Dimension|2015|79|x||||The Ghost Dimension
A Tale of Love and Darkness|2015|1|||||
American Pastoral|2016|2|||||
Shut In|2016|13|x||||
Handsome Devil|2016|0|||||
Better Watch Out|2016|0|x||||
Unlocked|2017|5|||||
Aftermath|2017|1|||||
Mary Shelley|2017|2|||||
Goodbye Christopher Robin|2017|7|||||
Wish Upon|2017|24|x||||
Gotti|2018|6|||||
Wildlife|2018|4|||||
Winchester|2018|44|x||||
Hotel Artemis|2018|13|||||
Entebbe|2018|10|||||
Mid90s|2018|9|||||
The Hurricane Heist|2018|33|||||
Destination Wedding|2018|2|||||
Paul, Apostle of Christ|2018|26|||||
Free Solo|2018|29|||||
The Balkan Line|2019|6|||||
The Silence|2019|2|x||||
The Good Liar|2019|34|||||
Stuber|2019|32|||||
What Men Want|2019|72|||||
Black Christmas|2019|18|x||||
The Assistant|2019|1|||||
Radioactive|2019|4|||||
The Ice Road|2021|8|||||
The Outfit|2022|4|||||
The Son|2022|4|||||
Armageddon Time|2022|7|||||
The Bikeriders|2023|36|||||
Blink Twice|2024|48|||||
Cuckoo|2024|7|x||||
I Saw the TV Glow|2024|5|x||||
Land of Bad|2024|7|||||
We Live in Time|2024|59|||||
A Different Man|2024|2|m?||||
Winnie-the-Pooh: Blood and Honey 2|2024|8|x||||Blood and Honey 2
Parthenope|2024|12|||||
Saturday Night|2024|10|||||
Caught Stealing|2025|33|||||
Song Sung Blue|2025|58|m||||
In the Grey|2026|28|||||
Paper Tiger|2026|6|||||
Artificial|2026|0|||||
Come to the Stable|1949|3|||||
Too Late the Hero|1970|2|||||
The Tamarind Seed|1974|8|||||
The Last Wave|1977|1|||||
The Dogs of War|1980|5|||||
The Final Conflict|1981|20|s x||||
Explorers|1985|10|||||
House|1985|22|x?||||
Mystery Train|1989|2|||||
Shocker|1989|17|x||||
Dad|1989|27|||||
The Hairdresser's Husband|1990|3|||||
Dragon Ball Z: The World's Strongest|1990|18|a||||The World's Strongest
The Hitman|1991|5|||||
Fortress|1992|56|||||
Sleepwalkers|1992|30|x||||
Searching for Bobby Fischer|1993|7|||||
Swingers|1996|5|||||
Tin Cup|1996|76|||||
Gummo|1997|0|||||
Wrongfully Accused|1998|10|||||
Godzilla 2000|1999|28|s||||
Hedwig and the Angry Inch|2001|4|m||||
The Twilight Samurai|2002|10|||||
FeardotCom|2002|19|x||||
Noi the Albino|2003|1|||||
Tideland|2005|1|||||
A Bittersweet Life|2005|10|||||
Russian Dolls|2005|24|s||||
Priceless|2006|28|||||
The Secret of the Grain|2007|15|||||
Walk Hard: The Dewey Cox Story|2007|21|m?||||Walk Hard,The Dewey Cox Story
The Chaser|2008|36|x||||
Superman/Batman: Public Enemies|2009|8|a h||||Superman/Batman,Public Enemies
The Founding of a Republic|2009|62|||||
Exit Through the Gift Shop|2010|5|||Brad Pitt||
The Disappearance of Haruhi Suzumiya|2010|8|||||
The Edge|2010|5|||||
Aftershock|2010|108|||||
Yolki|2010|25|||||
Red State|2011|2|x?||||
A Simple Life|2011|6|||||
Elena|2011|2|||||
Footloose|2011|64|m?||||
Evangelion: 3.0 You Can (Not) Redo|2012|67|||||3.0 You Can (Not) Redo
Joe|2013|2|||||
New World|2013|32|||||
In Order of Disappearance|2014|1|||||
Frank|2014|2|m?||||
'71|2014|3|||||
Wish I Was Here|2014|7|||||
The Signal|2014|2|||||
Z for Zachariah|2015|0|||||
Desierto|2015|5|||||
The Wave|2015|13|||||
Zama|2017|0|||||
Free Fire|2016|4|||||
The Girl with All the Gifts|2016|4|x?||||
The Mermaid|2016|554|||||
Marrowbone|2017|12|x||||
The Young Karl Marx|2017|5|||||
Bad Genius|2017|45|||||
I Want to Eat Your Pancreas|2018|6|a||||
Taxi 5|2018|39|s||||
Case Closed: Zero the Enforcer|2018|108|a||||Case Closed,Zero the Enforcer
Maquia: When the Promised Flower Blooms|2018|4|||||Maquia,When the Promised Flower Blooms
Colette|2018|16|||||
Zeroville|2019|0|||||
The Lodge|2019|3|x||||
Come Away|2020|2|||||
The Forgotten Battle|2020|6|||||
Broker|2022|19|||||
The Quiet Girl|2022|7|||||
Buddy|2026|27|x?||||
Citizen Vigilante|2026|67|||||
Saratoga|1937|3|||||
The Hurricane|1937|3|||||
Test Pilot|1938|4|||||
Babes in Arms|1939|3|m||||
Princess O'Rourke|1943|3|||||
The Valley of Decision|1945|9|||||
They Were Expendable|1945|4|||||
Ziegfeld Follies|1945|5|m||||
The Jolson Story|1946|8|m||||
The Harvey Girls|1946|5|m||||
The Flame and the Arrow|1950|6|||||
Affair in Trinidad|1952|7|m?||||
Knights of the Round Table|1953|8|||||
Escape from Fort Bravo|1953|3|||||
The Girl Can't Help It|1956|6|m||||
The Man in the Gray Flannel Suit|1956|4|||||
Trapeze|1956|16|||||
Swiss Family Robinson|1960|40|d||||
The Absent-Minded Professor|1961|25|d||||
The Carpetbaggers|1964|40|||||
Inside Daisy Clover|1965|2|m||||
Girl Happy|1965|3|m||||
Mirage|1965|3|||||
The Hallelujah Trail|1965|4|||||
Georgy Girl|1966|17|m?||||
The Quiller Memorandum|1966|2|||||
Targets|1968|0|x||||
Che!|1969|2|||||
The Brain|1969|42|||||
Sweet Charity|1969|8|m||||
Lovers and Other Strangers|1970|8|||||
The Molly Maguires|1970|2|||||
Darling Lili|1970|3|m||||
Lady Sings the Blues|1972|20|m?||||
Sounder|1972|17|||||
The Mackintosh Man|1973|2|||||
Cahill U.S. Marshal|1973|3|s||||
Emperor of the North Pole|1973|2|||||
Sssssss|1973|1|x||||
Capone|1975|2|||||
The Song Remains the Same|1976|12|||||
MacArthur|1977|16|||||
The Island of Dr. Moreau|1977|4|x?||||
Paradise Alley|1978|7|||||
A Wedding|1978|8|||||
The Passage|1979|1|||||
La Luna|1979|68|||||
Quadrophenia|1979|1|m||||
Time After Time|1979|13|||||
Stir Crazy|1980|101|||||
Urban Cowboy|1980|53|||||
The Big Brawl|1980|22|||||
Melvin and Howard|1980|4|||||
My Bloody Valentine|1981|6|x||||
An Eye for an Eye|1981|9|||||
The Great Muppet Caper|1981|31|m||||
The Star Chamber|1983|6|||||
Losin' It|1982|1||Tom Cruise|||
The Company of Wolves|1984|4|x||||
The Muppets Take Manhattan|1984|26|m||||
The Bostonians|1984|1|||||
Iron Eagle|1986|24|||||
Wildcats|1986|26|||||
Nothing in Common|1986|32||Tom Hanks|||
That's Life!|1986|4|||||
American Ninja 2: The Confrontation|1987|4|s||||American Ninja 2,The Confrontation
Can't Buy Me Love|1987|32|d?||||
Stand and Deliver|1988|14|||||
Eight Men Out|1988|6|||||
Phantasm II|1988|7|s x?||||
Colors|1988|47|||||
Mac and Me|1988|6|||||
Drowning by Numbers|1988|0|||||
Jacknife|1989|2|||||
Dead Bang|1989|8|||||
Three Fugitives|1989|41|d?||||
Lean on Me|1989|32|||||
Meet the Feebles|1989|0|m x?||||
Erik the Viking|1989|2|||||
Desperate Hours|1990|3|||||
Bad Influence|1990|13|||||
Mo' Better Blues|1990|16|m||Samuel L. Jackson||
State of Grace|1990|2|||||
Rambling Rose|1991|6|||||
Deceived|1991|29|d?||||
Shining Through|1992|44|||||
Pet Sematary Two|1992|17|s x||||
Newsies|1992|3|d m||||
Innocent Blood|1992|5|x?||||
Housesitter|1992|95|||||
Thunderheart|1992|23|||||
Rapid Fire|1992|14|||||
Children of the Corn II: The Final Sacrifice|1992|7|s x?||||Children of the Corn II,The Final Sacrifice
The Adventures of Huck Finn|1993|24|d||||
Shadowlands|1993|52|||||
Mr. Jones|1993|8|||||
A Good Man in Africa|1994|2|||||
Getting Even with Dad|1994|54|||||
The Little Rascals|1994|67|||||
The Favor|1994|3||Brad Pitt|||
The Ref|1994|11|d?||||
Canadian Bacon|1995|0|||||
Operation Dumbo Drop|1995|25|d||||
Mr. Holland's Opus|1995|106|||||
Candyman: Farewell to the Flesh|1995|14|x||||Candyman,Farewell to the Flesh
Jefferson in Paris|1995|6|d?||||
The Cure|1995|3|||||
The Addiction|1995|0|x||||
Freeway|1996|0|||||
The Arrival|1996|14|x||||
Multiplicity|1996|37|||||
Black Mask|1996|26|h||||
Mulholland Falls|1996|12|||||
Bulletproof|1996|23|m?||||
Ghosts of Mississippi|1996|13|||||
Flipper|1996|36|||||
Flirting with Disaster|1996|15|||||
Extreme Measures|1996|17|||||
Thinner|1996|15|x||||
Sgt. Bilko|1996|38|||||
Michael|1996|120|m?||||
The Man Who Knew Too Little|1997|14|||||
Playing God|1997|4|d?||||
Welcome to Sarajevo|1997|2|||||
Picture Perfect|1997|44|||||
Mad City|1997|10|||||
Dancing at Lughnasa|1998|2||Meryl Streep|||
Disturbing Behavior|1998|18|x||||
My Favorite Martian|1999|37|d||||
Breakfast of Champions|1999|0|||||
Titus|1999|3|||||
Teaching Mrs. Tingle|1999|9|||||
The Luzhin Defence|2000|2|||||
You Can Count on Me|2000|11|||||
Prozac Nation|2001|0|||||
Down to Earth|2001|71|||||
The Glass House|2001|24|||||
How High|2001|31|||||
Max Keeble's Big Move|2001|19|d||||
Get Over It|2001|20|m||||
Dragonfly|2002|52|d?||||
Moonlight Mile|2002|10|d?||||
Ballistic: Ecks vs. Sever|2002|20|||||Ballistic,Ecks vs. Sever
The Banger Sisters|2002|38|||||
Snow Dogs|2002|115|d||||
Ted Bundy|2002|0|x||||
Hey Arnold!: The Movie|2002|15|a||||Hey Arnold!,The Movie
The Brown Bunny|2003|1|||||
Sylvia|2003|3|||||
The In-Laws|2003|27|||||
D.E.B.S.|2004|0|||||
Torque|2004|46|||||
Twisted|2004|41||Samuel L. Jackson|||
If Only|2004|1|||||
Connie and Carla|2004|11|||||
Eating Out|2004|0|m?||||
In Good Company|2004|61|||||
The Bridge of San Luis Rey|2004|2|||||
Little Black Book|2004|22|||||
Spartan|2004|8|||||
Modigliani|2004|0|||||
Feast|2005|1|x?||||
Last Days|2005|2|m||||
The Secret Life of Words|2005|6|||||
Junebug|2005|3|||||
The Cave|2005|33|x?||||
Free Zone|2005|0|||||
The White Countess|2005|4|||||
Let's Go to Prison|2006|5|||||
Ask the Dust|2006|2|||||
Open Water 2: Adrift|2006|7|s x||||Open Water 2
Snow Cake|2006|1|||||
The Last Kiss|2006|16|||||
See No Evil|2006|19|x?||||
Happily N'Ever After|2006|38|a||||
St Trinian's|2007|29|s?||||
Flawless|2007|7|||||
Blonde Ambition|2007|2|||||
The Flock|2007|7|||||
D-War|2007|80|x||||
Charlie Bartlett|2007|5|||||
Battle in Seattle|2007|1|||||
Earth|2007|109|||||
Daddy Day Camp|2007|18|s||||
Code Name: The Cleaner|2007|10|||||Code Name,The Cleaner
Death Sentence|2007|17|||||
The Savages|2007|11|||||
P2|2007|8|x||||
Breach|2007|41|||||
Are We Done Yet?|2007|58|s||||
A Jihad for Love|2007|0|||||
The Sisterhood of the Traveling Pants 2|2008|44|s||||
The Children of Huang Shi|2008|8|||||
Lakeview Terrace|2008|45||Samuel L. Jackson|||
Drillbit Taylor|2008|50|||||
Brideshead Revisited|2008|14|||||
Two Lovers|2008|16|||||
College Road Trip|2008|52|d||||
The Secret Life of Bees|2008|40|||||
War, Inc.|2008|1|||||
The Great Buck Howard|2008|1||Tom Hanks|||
From Beginning to End|2009|0|||||
Observe and Report|2009|27|||||
Fanboys|2009|1|||||
Five Minutes of Heaven|2009|0|||||
The Rebound|2009|22|||||
Survival of the Dead|2009|0|s x||||
Veronika Decides to Die|2009|2|||||
New in Town|2009|29|||||
Creation|2009|2|||||
Labor Pains|2009|2|||||
The Tempest|2010|0|d?||||
Super|2010|1|h||||
Conviction|2010|11|||||
Wild Target|2010|4|||||
Kaboom|2010|1|||||
Casino Jack|2010|1|||||
Hubble|2010|74|||Leonardo DiCaprio||
Chico and Rita|2010|2|a||||
Take This Waltz|2011|5|||||
Martha Marcy May Marlene|2011|5|||||
Catch .44|2011|0|||||
Margaret|2011|1|||||
Bernie|2011|10|||||
Life in a Day|2011|0|||||
The Divide|2011|0|x||||
Texas Killing Fields|2011|2|||||
The Three Stooges|2012|55|||||
Love Is All You Need|2012|17|||||
Alex Cross|2012|35|s?||||
Fire with Fire|2012|2|||||
Great Expectations|2012|6|||||
The Bay|2012|2|x||||
Promised Land|2012|12|||||
The First Time|2012|0|||||
Disconnect|2012|2|||||
Now Is Good|2012|2|||||
The Magic of Belle Isle|2012|0|||||
Erased|2012|1|||||
A Haunted House|2013|60|x?||||
I Give It a Year|2013|28|||||
The Kings of Summer|2013|1|||||
The Loft|2014|11|||||
A Long Way Down|2014|7|||||
Kill the Messenger|2014|7|||||
A Haunted House 2|2014|25|s x?||||
The Guest|2014|3|||||
The Cut|2014|1|||||
The Human Centipede 3 (Final Sequence)|2015|0|s x?||||
Solace|2015|22|||||
Rock the Kasbah|2015|3|m?||||
The Sea of Trees|2015|1|||||
Truth|2015|7|||||
Strange Magic|2015|14|a d? m||||
Kingsglaive: Final Fantasy XV|2016|6|a||||Kingsglaive,Final Fantasy XV
Max Steel|2016|6|h?||||
Kidnap|2017|35|||||
The Choice|2016|24|||||
Where to Invade Next|2015|4|||||
Certain Women|2016|2|||||
Overdrive|2017|10|||||
Sleepless|2017|33|||||
Unforgettable|2017|18|||||
Fist Fight|2017|41|||||
All Eyez on Me|2017|56|m?||||
Thank You for Your Service|2017|10|||||
The Meyerowitz Stories|2017|0|||||
The Glass Castle|2017|22|||||
Mark Felt: The Man Who Brought Down the White House|2017|4|||||Mark Felt,The Man Who Brought Down the White House
Wonderstruck|2017|3|||||
Borg vs McEnroe|2017|3|||||
Diary of a Wimpy Kid: The Long Haul|2017|40|s||||The Long Haul
The Death & Life of John F. Donovan|2018|3|||||
Billionaire Boys Club|2018|3|||||
The Happy Prince|2018|3|||||
Acts of Violence|2018|0|||||
American Animals|2018|4|||||
Assassination Nation|2018|3|x?||||
Isn't It Romantic|2019|49|||||
The Personal History of David Copperfield|2019|15|||||
The Kitchen|2019|16|h?||||
A Dog's Way Home|2019|81|||||
Blackbird|2019|2|||||
Little Joe|2019|0|||||
Playing with Fire|2019|69|||||
Capone|2020|1|||||
The Way Back|2020|16|||||
Bill & Ted Face the Music|2020|6|s||||
Worth|2020|0|||||
Never Rarely Sometimes Always|2020|1|||||
Gretel & Hansel|2020|22|x||||
Supernova|2020|3|||||
Gunpowder Milkshake|2021|1|||||
The Last Letter from Your Lover|2021|2|||||
Willy's Wonderland|2021|0|x?||||
Firestarter|2022|15|s? x||||
Jackass Forever|2022|80|||||
Shotgun Wedding|2022|8|||||
After Ever Happy|2022|19|s||||
Good Luck to You, Leo Grande|2022|10|||||
Men|2022|11|x||||
Living|2022|12|||||
Whitney Houston: I Wanna Dance with Somebody|2022|60|m||||Whitney Houston,I Wanna Dance with Somebody
Next Goal Wins|2023|19|||||
Magic Mike's Last Dance|2023|57|s m?||||
Green Border|2023|4|||||
Taylor Swift: The Eras Tour|2023|267|m?||||Taylor Swift,The Eras Tour
Young Woman and the Sea|2024|2|d||||
The Last Showgirl|2024|7|m?||||
Memoir of a Snail|2024|8|a||||
The Roses|2025|52|||||
Good Luck, Have Fun, Don't Die|2025|10|||||
The Mastermind|2025|2|||||
Sorry, Baby|2025|3|||||
The Testament of Ann Lee|2025|4|m||||
Return to Silent Hill|2026|48|s? x||||
Whalefall|2026|40|d?||||
Insidious: Out of the Further|2026|172|s x||||Out of the Further
Melania|2026|17|||||
Thirty Seconds Over Tokyo|1944|6|||||
Objective, Burma!|1945|4|||||
Elephant Walk|1954|3|||||
The Comedians|1967|5|||||
The Valachi Papers|1972|17|||||
Behind the Green Door|1972|50|||||
The Swarm|1978|8|x?||||
Hopscotch|1980|13|||||
Happy Birthday to Me|1981|11|x||||
To Kill a Cop|1981|18|||||
Dead Men Don't Wear Plaid|1982|18|||||
Deathtrap|1982|19|||||
Le Dernier Combat|1983|2|||||
Brainstorm|1983|10|||||
The Last Starfighter|1984|29|||||
The Bride|1985|4|x||||
Lifeforce|1985|12|x||||
From Beyond|1986|1|x||||
Night of the Creeps|1986|1|x?||||
Extreme Prejudice|1987|11|||||
Powaqqatsi|1988|1|s||||
Class of 1999|1990|2|x||||
The Return of Swamp Thing|1989|6|s h x||||
Until the End of the World|1991|1|||||
Dragon Ball Z: Lord Slug|1991|16|a||||Lord Slug
Sonatine|1993|0|||||
Dragon Ball Z: Fusion Reborn|1995|24|a||||Fusion Reborn
The Doom Generation|1995|0|||||
Steel|1997|2|h||||
Paradise Road|1997|4|||||
Fools Rush In|1997|42|||||
Can't Hardly Wait|1998|26|||||
Wet Hot American Summer|2001|1|||||
Mad Love|2001|9|||||
Dolls|2002|5|||||
24 Hour Party People|2002|3|m?||||
Full Frontal|2002|3||Julia Roberts|Brad Pitt||
The Twins Effect|2003|28|x?||||
Bon Voyage|2003|15|||||
Tupac: Resurrection|2003|8|||||Tupac,Resurrection
Dead End|2003|75|x||||
Initial D|2005|11|||||
MirrorMask|2005|1|||||
The Turkish Gambit|2005|18|||||
The Promise|2005|31|||||
Love Wrecked|2005|4|m?||||
The Ten|2007|1|||||
Big Stan|2007|9|||||
Superman: Doomsday|2007|9|a h||||Superman,Doomsday
Repo! The Genetic Opera|2008|0|m x||||
Harry Brown|2009|10|||||
Unthinkable|2010|6||Samuel L. Jackson|||
Space Battleship Yamato|2010|50|||||
Another Year|2010|20|||||
Shark Night|2011|41|x||||
Courageous|2011|36|||||
Little Brother, Big Trouble: A Christmas Adventure|2012|24|a s||||Little Brother Big Trouble,A Christmas Adventure
The F Word|2013|10|||||
Witching & Bitching|2013|8|x?||||
The Rover|2014|3|||||
A Girl Walks Home Alone at Night|2014|1|x||||
The Admiral: Roaring Currents|2014|138|||||The Admiral,Roaring Currents
Kill Your Friends|2015|1|m?||||
Mistress America|2015|3|||||
Momentum|2015|1|||||
The Clan|2015|14|||||
The Throne|2015|46|||||
Things to Come|2016|6|||||
Popstar: Never Stop Never Stopping|2016|10|m?||||Popstar,Never Stop Never Stopping
The Book of Henry|2017|5|||||
See You up There|2017|16|||||
Snatched|2017|61|||||
C'est la vie!|2017|30|||||
Birds of Passage|2018|2|||||
Zoe|2018|0|||||
Gnome Alone|2017|11|a m||||
Operation Red Sea|2018|579|||||
First Cow|2019|1|||||
Guns Akimbo|2019|1|||||
Color Out of Space|2019|1|x||||
3 from Hell|2019|2|s x||||
Trouble|2019|14|a||||
One Piece: Stampede|2019|95|||||One Piece,Stampede
Alcarràs|2022|3|||||
Mrs. Harris Goes to Paris|2022|31|||||
Empire of Light|2022|11|||||
The Old Oak|2023|8|||||
How to Have Sex|2023|1|||||
Late Night with the Devil|2023|17|x||||
Bitter Christmas|2026|7|||||
A Guy Named Joe|1943|5|||||
Forever Amber|1947|5|||||
The Hucksters|1947|4|||||
Pinky|1949|4|||||
David and Bathsheba|1951|5|||||
Road to Bali|1952|3|m||||
Garden of Evil|1954|3|||||
Executive Suite|1954|4|||||
To Hell and Back|1955|6|||||
Interrupted Melody|1955|4|m?||||
Tea and Sympathy|1956|3|||||
Will Success Spoil Rock Hunter?|1957|5|||||
Designing Woman|1957|4|||||
Never So Few|1959|5|||||
Pollyanna|1960|4|d||||
Man's Favorite Sport?|1964|6|||||
Alvarez Kelly|1966|1|||||
Modesty Blaise|1966|2|||||
A Funny Thing Happened on the Way to the Forum|1966|3|m||||
The Trip|1967|10|||||
Madigan|1968|1|||||
The Charge of the Light Brigade|1968|1|||||
Inspector Clouseau|1968|2|s||||
Castle Keep|1969|2|||||
John and Mary|1969|4|||||
Medium Cool|1969|6|||||
The April Fools|1969|4|||||
Beyond the Valley of the Dolls|1970|9|m||||
Hi, Mom!|1970|1|||||
Gimme Shelter|1970|2|m?||||
The Abominable Dr. Phibes|1971|2|x?||||
Man of La Mancha|1972|12|m||||
It's Alive|1974|7|x||||
The Lords of Flatbush|1974|4|||||
The Hindenburg|1975|28|||||
Freaky Friday|1976|26|d||||
Obsession|1976|4|||||
Audrey Rose|1977|2|x||||
Same Time, Next Year|1978|23|m?||||
Hanover Street|1979|3||Harrison Ford|||
The Villain|1979|10|||||
When a Stranger Calls|1979|23|x||||
Yanks|1979|4|||||
Herbie Goes Bananas|1980|18|s d||||
Tom Horn|1980|9|||||
Battle Beyond the Stars|1980|11|||||
The Burning|1981|1|x||||
Enter the Ninja|1981|15|||||
Author! Author!|1982|13|||||
Silent Rage|1982|10|x?||||
Night Shift|1982|21|||||
My Favorite Year|1982|20|||||
Amityville II: The Possession|1982|12|s? x||||Amityville II,The Possession
Valley Girl|1983|17|||||
Never Cry Wolf|1983|30|d||||
City Heat|1984|38|||||
Another Country|1984|2|||||
Best Defense|1984|19|||||
Fandango|1985|0|||||
F/X|1986|21|||||
Back to School|1986|91|||||
Armed and Dangerous|1986|16|||||
Legal Eagles|1986|93|||||
Some Kind of Wonderful|1987|18|||||
The Dead|1987|4|||||
A Better Tomorrow II|1987|23|s||||
Someone to Watch Over Me|1987|10|||||
Mannequin|1987|43|||||
Monkey Shines|1988|5|x||||
A World Apart|1988|8|||||
Sunset|1988|5|||||
Fright Night Part 2|1988|3|s x||||
Beaches|1988|57|d?||||
Shoot to Kill|1988|29|d?||||
Longtime Companion|1989|5|||||
Blind Fury|1989|3|||||
Warlock|1989|9|x?||||
Leviathan|1989|19|x?||||
Nuns on the Run|1990|11|||||
After Dark, My Sweet|1990|3|||||
The Handmaid's Tale|1990|5|||||
The NeverEnding Story II: The Next Chapter|1990|32|s||||The NeverEnding Story II,The Next Chapter
Nightbreed|1990|16|x||||
Stanley & Iris|1990|6|||||
Vincent & Theo|1990|2|||||
Guilty by Suspicion|1991|9|||||
The Marrying Man|1991|12|||||
Don't Tell Mom the Babysitter's Dead|1991|25|||||
A Kiss Before Dying|1991|15|||||
For the Boys|1991|23|m||||
Mississippi Masala|1991|7|||||
Only the Lonely|1991|25|||||
Slacker|1990|1|||||
At Play in the Fields of the Lord|1991|1|||||
Year of the Gun|1991|1|||||
Christopher Columbus: The Discovery|1992|9|||||Christopher Columbus,The Discovery
Captain Ron|1992|23|d?||||
White Sands|1992|18|||Samuel L. Jackson||
Freejack|1992|37|||||
Night and the City|1992|6|||||
A Stranger Among Us|1992|12|||||
A Far Off Place|1993|13|d||||
Blood In Blood Out|1993|4|||||
The Crush|1993|14|||||
Another Stakeout|1993|30|d?||||
A Dangerous Woman|1993|1|||||
The Real McCoy|1993|6|||||
Nostradamus|1994|0|||||
D2: The Mighty Ducks|1994|46|s d||||D2,The Mighty Ducks
Blown Away|1994|53|||||
My Father the Hero|1994|45|d?||||
The War|1994|16|||||
How to Make an American Quilt|1995|41|||||
Waiting to Exhale|1995|82|||||
The Crossing Guard|1995|7|||||
Blue in the Face|1995|1|||||
Night Falls on Manhattan|1996|10|||||
Heaven's Prisoners|1996|5|||||
Lone Star|1996|13|||||
I Shot Andy Warhol|1996|2|||||
Kama Sutra: A Tale of Love|1996|9|||||Kama Sutra,A Tale of Love
White Squall|1996|10|||||
The Truth About Cats & Dogs|1996|59|||||
An Alan Smithee Film: Burn Hollywood Burn|1997|0|||||An Alan Smithee Film,Burn Hollywood Burn
A Thousand Acres|1997|8|d?||||
Inventing the Abbotts|1997|6|||||
Hush|1998|14|||||
Nightwatch|1997|1|x||||
The Deep End of the Ocean|1999|28|||||
For Love of the Game|1999|46|||||
Summer of Sam|1999|19|d?||||
The Limey|1999|3|||||
Bless the Child|2000|40|x||||
Gun Shy|2000|3||Sandra Bullock|||
Next Friday|2000|60|s m||||
Hanging Up|2000|52|||||
Highlander: Endgame|2000|16|s||||Highlander,Endgame
Supernova|2000|15|x||||
All the Pretty Horses|2000|18|||||
Cecil B. Demented|2000|2|||||
Bubble Boy|2001|5|d?||||
Super Troopers|2001|23|||||
Extreme Ops|2002|10|||||
No Good Deed|2002|1||Samuel L. Jackson|||
Nicholas Nickleby|2002|4|||||
Spider|2002|6|||||
Narc|2002|13|||||
Ripley's Game|2002|6|||||
Malibu's Most Wanted|2003|34|m||||
Radio|2003|53|||||
Wonderland|2003|2|||||
Young Adam|2003|2|||||
The Corporation|2003|5|||||
Shade|2003|0|||||
The Cooler|2003|10|||||
Beyond the Sea|2004|8|m||||
Ladies in Lavender|2004|20|||||
Suspect Zero|2004|11|||||
Survival Island|2005|1|||||
Fateless|2005|3|||||
The Matador|2005|17|||||
White Noise|2005|91|x||||
The Greatest Game Ever Played|2005|15|d||||
Into the Sun|2005|0|||||
The Man|2005|10||Samuel L. Jackson|||
Because of Winn-Dixie|2005|34|||||
Flicka|2006|22|s?||||
Lonely Hearts|2007|2|||||
Cashback|2006|2|||||
The Astronaut Farmer|2006|11|||||
Who Killed the Electric Car?|2006|2||Tom Hanks|||
Facing the Giants|2006|10|||||
Grandma's Boy|2006|7|||||
Gridiron Gang|2006|41|||||
The Good Night|2007|1|m?||||
Balls of Fury|2007|41|||||
Lucky You|2007|8|||||
Grace Is Gone|2007|1|||||
Things We Lost in the Fire|2007|8|||||
The Band's Visit|2007|15|||||
Redacted|2007|1|||||
My Best Friend's Girl|2008|42|||||
Sunshine Cleaning|2008|17|||||
Ghost Town|2008|27|||||
Stop-Loss|2008|11|||||
The Midnight Meat Train|2008|4|x||||
Goal III: Taking on the World|2009|0|s||||Goal III,Taking on the World
Armored|2009|24|||||
Bandslam|2009|12|m||||
Fighting|2009|32|||||
Jonas Brothers: The 3D Concert Experience|2009|30|d||||Jonas Brothers,The 3D Concert Experience
Lesbian Vampire Killers|2009|4|x?||||
Echelon Conspiracy|2009|2|||||
The Boondock Saints II: All Saints Day|2009|11|s||||The Boondock Saints II,All Saints Day
Fired Up!|2009|18|||||
The Private Lives of Pippa Lee|2009|3|||||
Looking for Eric|2009|12|||||
The Stepfather|2009|31|x||||
Henry's Crime|2010|2|||||
Oceans|2009|83|||||
Tamara Drewe|2010|12|||||
The Way|2010|14|||||
Death at a Funeral|2010|49|||||
Hesher|2010|0|||||
Rubber|2010|1|x?||||
The Woman in the Fifth|2011|1|||||
11-11-11|2011|7|x||||
Rampart|2011|1|||||
I Don't Know How She Does It|2011|31|||||
Straw Dogs|2011|11|||||
The Lady|2011|8|||||
Faces in the Crowd|2011|2|x||||
W.E.|2011|2|||||
Sleeping Beauty|2011|0|||||
Bucky Larson: Born to Be a Star|2011|2|||||Bucky Larson,Born to Be a Star
The Man with the Iron Fists|2012|20|||||
Think Like a Man|2012|96|||||
Bait 3D|2012|34|x?||||
Paradise: Love|2012|2|||||Paradise
A Coffee in Berlin|2012|3|||||
Safety Not Guaranteed|2012|4|||||
The Iceman|2012|5|||||
Admission|2013|19|||||
One Direction: This Is Us|2013|69|m?||||One Direction,This Is Us
Fading Gigolo|2013|23|||||
Jessabelle|2014|7|x||||
Camp X-Ray|2014|0|||||
The Prince|2014|1|||||
Last Knights|2015|2|||||
The Vatican Tapes|2015|15|x||||
Strangerland|2015|1|||||
The Wedding Ringer|2015|80|||||
Cell|2016|1|x|Samuel L. Jackson|||
Fathers and Daughters|2015|5|||||
Max|2015|44|||||
The Perfect Guy|2015|60|||||
Blinky Bill the Movie|2015|4|a||||
In a Valley of Violence|2016|0|||||
Masterminds|2016|31|||||
Crouching Tiger, Hidden Dragon: Sword of Destiny|2016|39|s||||Crouching Tiger Hidden Dragon,Sword of Destiny
Brimstone|2016|2|||||
Elvis & Nixon|2016|2|||||
Keanu|2016|21|||||
Planetarium|2016|1|||||
Imperium|2016|0|||||
Jeepers Creepers 3|2017|4|s x||||
Amityville: The Awakening|2017|8|s x||||Amityville,The Awakening
Beyond Skyline|2017|1|s||||
Shot Caller|2017|3|||||
Marshall|2017|10|||||
The Dinner|2017|2|||||
Home Again|2017|37|||||
Last Flag Flying|2017|2|s||||
Final Portrait|2017|2|||||
6 Below: Miracle on the Mountain|2017|1|||||6 Below,Miracle on the Mountain
Replicas|2018|9|||||
The Possession of Hannah Grace|2018|43|x||||
Siberia|2018|1|||||
City of Lies|2018|3|m?||||
The Catcher Was a Spy|2018|1|||||
The Nightingale|2018|1|||||
Welcome to Marwen|2018|13|||||
I Can Only Imagine|2018|86|m?||||
Vox Lux|2018|1|m||||
RBG|2018|14|||||
Thomas & Friends: Big World! Big Adventures!|2018|3|a m?||||Thomas & Friends,Big World! Big Adventures!
Fighting with My Family|2019|40|||||
Escape Plan: The Extractors|2019|2|s||||Escape Plan,The Extractors
The Beach Bum|2019|5|||||
Jay and Silent Bob Reboot|2019|5|s||||
Matthias & Maxime|2019|2|||||
Jexi|2019|11|||||
A Dog's Journey|2019|76|s||||
Can You Keep a Secret?|2019|1|||||
Penguin Bloom|2020|6|||||
The Turning|2020|19|x||||
The Nest|2020|2|||||
Antebellum|2020|8|x||||
Let Him Go|2020|11|||||
The Eight Hundred|2020|461|||||
The Rental|2020|4|x||||
The Comeback Trail|2020|2|||||
Tesla|2020|0|||||
Music|2021|1|m||||
Memoria|2021|1|||||
The Unholy|2021|31|x||||
The Harder They Fall|2021|0|||||
Redeeming Love|2022|9|||||
Navalny|2022|0|||||
Knights of the Zodiac|2023|7|||||
The Boys in the Boat|2023|56|||||
Boy Kills World|2023|3|||||
She Came to Me|2023|1|||||
The Exorcism|2024|13|x||||
Better Man|2024|22|m||||
Mothers' Instinct|2024|3|||||
The Strangers: Chapter 1|2024|48|x||||Chapter 1
Back to Black|2024|51|m?||||
Kneecap|2024|5|m||||
The Day the Earth Blew Up|2024|16|a s?||||
The Alto Knights|2025|10|||||
Last Breath|2025|25|||||
The History of Sound|2025|3|||||
Ella McCay|2025|5|d?||||
Rental Family|2025|27|||||
Highest 2 Lowest|2025|2|m?||||
The Wizard of the Kremlin|2025|8|||||
Mother Mary|2026|3|m?||||
The Death of Robin Hood|2026|10|||||
Pressure|2026|40|||||
One Night Only|2026|25|m?||||
Wicker|2026|42|||||
They Will Kill You|2026|19|x?||||
Wake in Fright|1971|0|||||
The Drowning Pool|1975|3|s||||
Black Sunday|1977|16|||||
Saturn 3|1980|9|x||||
Used Cars|1980|12|||||
Prince of the City|1981|8|||||
10 to Midnight|1983|7|x?||||
Better Off Dead|1985|10|||||
Into the Night|1985|8|||||
The Bedroom Window|1987|13|||||
Suspect|1987|19|||||
Dragon Ball: Mystical Adventure|1988|22|a||||Dragon Ball,Mystical Adventure
Short Circuit 2|1988|22|s||||
Repossessed|1990|1|x?||||
Quigley Down Under|1990|21|||||
Graveyard Shift|1990|12|x||||
Flirting|1991|4|s||||
Deep Cover|1992|17|||||
Passion Fish|1992|4|||||
Dragon Ball Z: Bojack Unbound|1993|20|a||||Bojack Unbound
Mixed Nuts|1994|7|||||
Dragon Ball Z: Broly – Second Coming|1994|24|a||||Broly – Second Coming
Irma Vep|1996|0|||||
The Associate|1996|13|||||
The Ignorant Fairies|2001|6|||||
Spun|2002|1|||||
The Best of Youth|2003|3|||||
Time of the Wolf|2003|0|||||
Head of State|2003|39|||||
A Home at the End of the World|2004|2|||||
The Upside of Anger|2005|28|||||
Little Fish|2005|3|||||
Azur & Asmar: The Princes' Quest|2006|12|a||||Azur & Asmar,The Princes' Quest
The Last Mimzy|2007|28|||||
Youth Without Youth|2007|3|||||
Sukiyaki Western Django|2007|3|||||
The Irony of Fate 2|2007|56|s||||
Revanche|2008|0|||||
The Brothers Bloom|2008|6|||||
Space Chimps|2008|65|a||||
Tetro|2009|3|||||
Extraordinary Measures|2010|15||Harrison Ford|||
Batman: Year One|2011|2|h||||Year One
The Guard|2011|21|||||
Rurouni Kenshin|2012|37|||||
Romeo & Juliet|2013|3|||||
Filth|2013|9|||||
The German Doctor|2013|3|||||
Metro|2013|12|||||
Black Sea|2014|2|||||
United Passions|2014|0|||||
American Heist|2014|2|||||
Sunstroke|2014|2|||||
Miles Ahead|2015|5|m?||||
The 9th Life of Louis Drax|2016|1|x?||||
Hot Tub Time Machine 2|2015|13|s||||
The Last Face|2016|1|||||
The Innocents|2016|7|||||
A Family Man|2016|2|||||
Two Is a Family|2016|33|||||
One Piece Film: Gold|2016|71|||||
Chocolat|2016|15|||||
Earthquake|2016|4|||||
Tom of Finland|2017|2|||||
The Wall|2017|4|||||
The Vanishing|2018|1|||||
Day of the Dead: Bloodline|2017|0|x?||||Day of the Dead,Bloodline
Miracle in Cell No. 7|2019|17|||||
The Wolf's Call|2019|24|||||
Better Days|2019|232|||||
Sputnik|2020|0|x||||
After Yang|2021|1|||||
Case Closed: The Scarlet Bullet|2021|102|a||||The Scarlet Bullet
Joyland|2022|1|||||
Marlowe|2022|6|||||
Arcadian|2024|1|x?||||
Her Private Hell|2026|1|||||
Northwest Passage|1940|3|||||
They Died with Their Boots On|1941|4|||||
Wake Island|1942|4|||||
Mrs. Parkington|1944|6|||||
The Miracle of Morgan's Creek|1943|9|||||
A Song to Remember|1945|7|m?||||
State Fair|1945|4|m||||
A Stolen Life|1946|5|||||
Captain from Castile|1947|4|||||
The Secret Life of Walter Mitty|1947|3|m||||
The Sea of Grass|1947|5|||||
Possessed|1947|3|||||
The Bachelor and the Bobby-Soxer|1947|6|||||
Body and Soul|1947|3|||||
A Date with Judy|1948|5|m||||
Hans Christian Andersen|1952|6|m||||
Young Bess|1953|4|||||
Désirée|1954|9|||||
Green Fire|1954|4|||||
The Swan|1956|4|||||
Bhowani Junction|1956|5|||||
The Grass Is Greener|1960|6|||||
Cimarron|1960|5|||||
That Touch of Mink|1962|18|m?||||
Captain Newman, M.D.|1963|4|||||
The Unsinkable Molly Brown|1964|11|m||||
Don't Make Waves|1967|1|||||
The St. Valentine's Day Massacre|1967|2|||||
Who's That Knocking at My Door|1967|0|||||
The Killing of Sister George|1968|5|||||
The Scalphunters|1968|3|||||
Charro!|1969|2|||||
The Wrecking Crew|1968|2|s||||
Change of Habit|1969|4|||||
Alice's Restaurant|1969|6|m?||||
The Sterile Cuckoo|1969|14|||||
The Only Game in Town|1970|2|||||
Scrooge|1970|3|m||||
The Boys in the Band|1970|4|||||
A New Leaf|1971|5|||||
Kotch|1971|5|||||
Sometimes a Great Notion|1971|4|||||
The Hot Rock|1972|4|||||
Flesh for Frankenstein|1973|7|x||||
The Crazies|1973|0|x?||||
Cinderella Liberty|1973|4|||||
Herbie Rides Again|1974|38|s d||||
Foxy Brown|1974|2|||||
Hester Street|1975|4|||||
Damnation Alley|1977|9|||||
Rabid|1977|7|x||||
Good Guys Wear Black|1978|18|||||
Comes a Horseman|1978|10|||||
Foul Play|1978|45|||||
The Electric Horseman|1979|62|||||
The Sea Wolves|1980|0|||||
The Stunt Man|1980|7|||||
When Time Ran Out...|1980|4|||||
The Island|1980|16|x?||||
He Knows You're Alone|1980|5|x||Tom Hanks||
Whose Life Is It Anyway?|1981|6|||||
Eye of the Needle|1981|18|||||
Eyewitness|1981|6|||||
S.O.B.|1981|15|||||
The Prowler|1981|1|x||||
Tarzan, the Ape Man|1981|36|||||
The Entity|1982|13|x||||
Galaxy of Terror|1981|4|x||||
One from the Heart|1982|1|m||||
Class of 1984|1982|6|||||
Forced Vengeance|1982|7|||||
Alone in the Dark|1982|1|x||||
Eureka|1983|0|||||
Amityville 3-D|1983|6|s x||||
Gorky Park|1983|16|||||
Uncommon Valor|1983|30|||||
Breathless|1983|20|||||
Sleepaway Camp|1983|11|x||||
Mr. Mom|1983|65|||||
Beat Street|1984|17|m||||
Swing Shift|1984|7|||||
The Ice Pirates|1984|14|||||
The Hotel New Hampshire|1984|5|||||
Iceman|1984|7|||||
Private Resort|1985|0|||||
The Sure Thing|1985|18|||||
The Journey of Natty Gann|1985|10|d||||
8 Million Ways to Die|1986|1|||||
Crimes of the Heart|1986|23|m?||||
No Man's Land|1987|3|||Brad Pitt||
The Sicilian|1987|5|||||
Assassination|1987|6|||||
Iron Eagle II|1988|10|||||
Two Moon Junction|1988|2|||||
Hero and the Terror|1988|5|||||
Distant Voices, Still Lives|1988|1|||||
Clean and Sober|1988|9|||||
Stormy Monday|1988|2|||||
Begotten|1989|0|x||||
The January Man|1989|5|||||
Chances Are|1989|16|||||
Enemies, A Love Story|1989|16|||||
Old Gringo|1989|4|||||
Best of the Best|1989|14|||||
Babar: The Movie|1989|1|a||||Babar,The Movie
Men at Work|1990|16|||||
Heart Condition|1990|4|||||
White Palace|1990|17|||||
Pump Up the Volume|1990|12|||||
Mr. Destiny|1990|15|d?||||
Betsy's Wedding|1990|20|d?||Samuel L. Jackson||
Soapdish|1991|36|||||
Edward II|1991|1|||||
Class Action|1991|28|||||
Life Stinks|1991|4|||||
Mobsters|1991|20|||||
Poison|1991|1|x||||
Prelude to a Kiss|1992|23|||||
Where the Day Takes You|1992|0||Will Smith|||
Mr. Saturday Night|1992|23|||||
The Mambo Kings|1992|7|m||||
Love Field|1992|1|||||
Sarafina!|1992|9|m||||
The Beverly Hillbillies|1993|57|||||
Fire in the Sky|1993|20|x||||
3 Ninjas Kick Back|1994|12|s||||
City Slickers II: The Legend of Curly's Gold|1994|72|s||||City Slickers II,The Legend of Curly's Gold
Killing Zoe|1993|1|||||
Leprechaun 2|1994|2|s x?||||
The Celluloid Closet|1996|1|||Tom Hanks||
Living in Oblivion|1995|1|||||
Powder|1995|31|||||
The Mangler|1995|2|x||||
Forget Paris|1995|56|||||
Restoration|1995|4|||||
Two Much|1995|14|d?||||
The Sunchaser|1996|0|||||
Barb Wire|1996|4|h?||||
If Lucy Fell|1996|2|||||
Moll Flanders|1996|3|||||
Albino Alligator|1996|0|||||
It's My Party|1996|1|||||
The Apostle|1997|21|||||
Gridlock'd|1997|6|||||
Shadow Conspiracy|1997|2|||||
Switchback|1997|6|||||
The Hi-Lo Country|1998|0|||||
The Odd Couple II|1998|19|s||||
Little Voice|1998|5|m||||
Return to Paradise|1998|8|||||
The Big Hit|1998|27|||||
Get Real|1998|1|||||
Jinnah|1998|0|||||
Onegin|1999|2|||||
Liberty Heights|1999|4|||||
Snow Falling on Cedars|1999|23|||||
Trick|1999|2|||||
An Ideal Husband|1999|31|||||
The Corruptor|1999|24|||||
Jawbreaker|1999|3|||||
Life|1999|73|||||
Gloria|1999|5|||||
The Other Sister|1999|28|d?||||
Return to Me|2000|36|||||
What Planet Are You From?|2000|14|||||
Center Stage|2000|26|m||||
My Dog Skip|2000|36|||||
Town & Country|2001|10|||||
Blow Dry|2001|1|||||
Josie and the Pussycats|2001|15|m||||
Mimic 2|2001|0|s x||||
Buffalo Soldiers|2001|2|||||
Winged Migration|2001|53|||||
The Body|2001|0|||||
Impostor|2001|8|||||
Crazy/Beautiful|2001|20|d?||||
My Little Eye|2002|7|x||||
Stealing Harvard|2002|14|||||
Antwone Fisher|2002|23|||||
Big Trouble|2002|8|d?||||
Dahmer|2002|0|x||||
Bubba Ho-Tep|2002|1|x?||||
Drumline|2002|58|m||||
Killing Me Softly|2002|8|||||
Abandon|2002|12|||||
So Close|2002|1|||||
House of the Dead|2003|14|s? x?||||
Code 46|2003|1|||||
The United States of Leland|2003|0|||||
A Guy Thing|2003|17|||||
The Fighting Temptations|2003|33|m||||
Gods and Generals|2003|13|s?||||
It's All Gone Pete Tong|2004|2|||||
Stage Beauty|2004|2|||||
The Clearing|2004|12|||||
Born into Brothels|2004|4|||||
Immortal|2004|7|||||
The Life and Death of Peter Sellers|2004|2|||||
An American Haunting|2005|30|x||||
The Quiet|2005|0|x||||
Romance & Cigarettes|2005|3|m||||
The Wendell Baker Story|2005|0|||||
Black Sheep|2006|5|x?||||
Bordertown|2007|8|||||
Catch a Fire|2006|6|||||
Turistas|2006|15|x||||
School for Scoundrels|2006|24|||||
We Are Marshall|2006|44|||||
Glory Road|2006|43|d||||
Jesus Camp|2006|1|||||
Primeval|2007|15|x?||||
Trade|2007|1|||||
The Lookout|2007|5|||||
Wind Chill|2007|0|x||||
The Seeker|2007|32|||||
Run Fatboy Run|2007|34|||||
Mr. Woodcock|2007|34|||||
Prey|2007|4|x?||||
Me and Orson Welles|2008|2|||||
Deception|2008|17|||||
Flame & Citron|2008|10|||||
Over Her Dead Body|2008|22|||||
Miracle at St. Anna|2008|9|d?||||
The Hottie and the Nottie|2008|2|||||
Easy Virtue|2008|18|||||
Wendy and Lucy|2008|1|||||
In the Electric Mist|2009|8|||||
The Collector|2009|10|x||||
Dance Flick|2009|32|m||||
Pope Joan|2009|27|||||
Blood: The Last Vampire|2009|6|x?||||Blood,The Last Vampire
My One and Only|2009|3|||||
Mother and Child|2009|6||Samuel L. Jackson|||
Shanghai|2010|15|||||
Secretariat|2010|60|d||||
Country Strong|2010|21|m||||
Curious George 2: Follow That Monkey!|2009|2|a s||||Curious George 2,Follow That Monkey!
A Few Best Men|2011|16|||||
Grave Encounters|2011|5|x||||
Prom|2011|11|d||||
Samsara|2011|6|||||
Lay the Favorite|2012|2|||||
Chasing Mavericks|2012|8|||||
Fun Size|2012|11|||||
The Guilt Trip|2012|42|||||
Robot & Frank|2012|5|||||
The Lords of Salem|2012|2|x||||
Populaire|2012|13|||||
What Maisie Knew|2012|3|||||
Nurse 3D|2013|1|x||||
Dark Skies|2013|28|x||||
Blood Ties|2013|2|||||
Charlie Countryman|2013|0|||||
Devil's Knot|2013|2|||||
The Love Punch|2013|5|||||
The Invisible Woman|2013|3|||||
The Skeleton Twins|2014|6|||||
The Good Lie|2014|3|||||
Million Dollar Arm|2014|39|d||||
Heaven Is for Real|2014|102|||||
5 to 7|2014|1|||||
Hector and the Search for Happiness|2014|6|||||
Samba|2014|39|||||
High-Rise|2015|4|||||
Man Up|2015|3|||||
Vice|2015|2|||||
Louder Than Bombs|2015|1|||||
Miss You Already|2015|8|||||
The Gallows|2015|43|x||||
Wolf Warrior|2015|90|||||
Cop Car|2015|0|||||
Friend Request|2016|11|x||||
31|2016|1|x?||||
Exposed|2016|0|||||
I Am Wrath|2016|0|||||
King Cobra|2016|0|||||
Megan Leavey|2017|14|||||
Berlin Syndrome|2017|1|x||||
My Cousin Rachel|2017|9|||||
My Friend Dahmer|2017|1|x||||
The Leisure Seeker|2017|19|||||
On the Beach at Night Alone|2017|0|||||
Brad's Status|2017|4|||||
Beach Rats|2017|1|||||
Columbus|2017|1|||||
The Cakemaker|2017|1|||||
Life of the Party|2018|66|||||
The Rider|2017|4|||||
Every Day|2018|13|||||
Dumplin'|2018|0|m||||
Red Joan|2018|10|||||
Vita & Virginia|2018|1|||||
The Extraordinary Journey of the Fakir|2018|3|||||
Three Identical Strangers|2018|12|||||
A.X.L.|2018|15|||||
Mia and the White Lion|2018|36|||||
Viy 2: Journey to China|2019|9|s x||||Viy 2,Journey to China
Captive State|2019|9|||||
The Report|2019|0|||||
Skin|2018|0|||||
The Kid|2019|2|||||
Seberg|2019|1|||||
The Poison Rose|2019|0|||||
Waves|2019|3|||||
Paradise Hills|2019|0|||||
Black and Blue|2019|23|||||
Queen & Slim|2019|48|||||
Luce|2019|2|||||
Downhill|2020|9|||||
On the Rocks|2020|1|||||
The Secret Garden|2020|9|||||
I Still Believe|2020|17|m?||||
Fatima|2020|0|||||
Jiu Jitsu|2020|0|||||
Prey for the Devil|2022|45|x||||
A Boy Called Christmas|2021|4|||||
C'mon C'mon|2021|4|||||
Copshop|2021|7|||||
The King's Daughter|2022|2|||||
Emily|2022|4|||||
Devotion|2022|22|||||
The Bob's Burgers Movie|2022|34|a d? m?||||
Love Again|2023|13|||||
White Bird|2024|9|s?||||
Hypnotic|2023|16|||||
Freelance|2023|10|||||
The Palace|2023|1|||||
BlackBerry|2023|3|||||
Reagan|2024|30|||||
Rust|2024|0|||||
Bird|2024|2|||||
Imaginary|2024|44|x||||
Thelma|2024|13|||||
In the Lost Lands|2025|6|||||
Hedda|2025|0|||||
Honey Don't!|2025|7|||||
Kiss of the Spider Woman|2025|2|m||||
Primate|2025|41|x||||
Mutiny|2026|30|||||
Reminders of Him|2026|89|||||
Sense and Sensibility|2026|46|||||
Violent Night 2|2026|26|s h?||||
The Mosquito Bowl|2026|1|||||
The Sandlot|1993|34|||||
Tommy Boy|1995|33|||||
Rudy|1993|33|||||
Little Giants|1994|19|||||
Now and Then|1995|38|||||
Akeelah and the Bee|2006|19|||||
Black Sheep|1996|32|||||
Ernest Saves Christmas|1988|28|d?||||
Ernest Goes to Camp|1987|24|d?||||
Good Burger|1997|24|||||
Rookie of the Year|1993|56|||||
Stick It|2006|32|d?||||
Diary of a Mad Black Woman|2005|51|||||
Soul Food|1997|44|||||
Love & Basketball|2000|28|||||
The Best Man|1999|34|||||
The Rookie|2002|81|d||||
Ernest Scared Stupid|1991|14|d? x?||||
`.trim().split('\n').map((line, rank) => {
  const [title, year, gross, facts, cast, small, by, also] = line.split('|'), list = s => s ? s.split(',') : [];
  return { rank, title, year: +year, gross: +gross, flags: facts.split(' '), cast: list(cast), small: list(small), by: list(by), also: list(also) };
});
if (typeof module !== 'undefined') module.exports = { MOVIES };
