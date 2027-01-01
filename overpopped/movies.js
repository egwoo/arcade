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
The Parent Trap|1998|92|d||||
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
Ace Ventura: When Nature Calls|1995|212|s|Jim Carrey|||Ace Ventura,When Nature Calls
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
The Phantom of the Opera|2004|155|m||||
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
Krrish|2006|18|s h m||||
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
Nine (2009 live-action film)|2009|54|m||||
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
Sherlock Gnomes|2018|98|a s m||||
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
`.trim().split('\n').map((line, rank) => {
  const [title, year, gross, facts, cast, small, by, also] = line.split('|'), list = s => s ? s.split(',') : [];
  return { rank, title, year: +year, gross: +gross, flags: facts.split(' '), cast: list(cast), small: list(small), by: list(by), also: list(also) };
});
if (typeof module !== 'undefined') module.exports = { MOVIES };
