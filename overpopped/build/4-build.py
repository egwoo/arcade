import json,re,html,sys
films=json.load(open('films.json'));w=json.load(open('wiki.json'));cast=json.load(open('cast.json'));wd=json.load(open('wdgross.json'));OUT=sys.argv[1]
SERIES={}
def clean(s):
    s=re.sub(r'<!--.*?-->','',s,flags=re.S);s=re.sub(r'<ref[^>]*/>|<ref.*?</ref>','',s,flags=re.S);s=re.sub(r'\{\{\s*(?:nbsp?|spaces?|thin ?space|thinsp|nnbsp)\b[^}]*\}\}',' ',s,flags=re.I).replace('&nbsp;',' ');return html.unescape(s)
def field(t,k):
    m=re.search(r'\n?\s*\|\s*'+k+r'\s*=(.*?)(?=\n\s*\|\s*[\w ]+=|\n\s*\}\}\s*\n|\Z)',t,re.S);return m.group(1).strip() if m else ''
def names(s):
    return [re.sub(r'\s*\(.*?\)','',(a.split('|')[-1])).strip() for a in re.findall(r'\[\[([^\]]+)\]\]',s)]
def gross(s):
    s=re.sub(r'\{\{(?:US\$|USD|US dollar)\|([^|}]+)[^}]*\}\}',r'$\1',s,flags=re.I);s=re.sub(r'\{\{[Ee]st[^}]*\}\}','',s)
    m=re.search(r'\$\s*([\d.,]+)(?:\s*[–—-]\s*\$?([\d.,]+))?\s*(billion|million|M\b|B\b)?',s)
    if not m: return None
    f=lambda x:float(x.replace(',','').rstrip('.'))
    try: v=f(m.group(1)); v=(v+f(m.group(2)))/2 if m.group(2) else v
    except ValueError: return None
    return v*{'billion':1000,'B':1000,'million':1,'M':1,None:1e-6}[m.group(3)]
YES_A={'WALL-E','Fantasia','Fantasia 2000','Happy Feet','The Lego Movie','The Lego Movie 2: The Second Part'}
NOT_A={'Strays','Harold and the Purple Crayon',('The Adventures of Pinocchio',1996),'The Flintstones in Viva Rock Vegas','Welcome to Marwen','Immortal','Aliens in the Attic',('The Witches',2020),'Goosebumps 2: Haunted Halloween','Pink Floyd – The Wall','Anchors Aweigh','Young Sherlock Holmes','Lyle, Lyle, Crocodile','Furry Vengeance','Street Fighter','Maleficent','Maleficent: Mistress of Evil','Night at the Museum','Night at the Museum: Battle of the Smithsonian','Night at the Museum: Secret of the Tomb','Alice Through the Looking Glass','102 Dalmatians','101 Dalmatians','The Sorcerer\'s Apprentice',('Aladdin',2019),('Beauty and the Beast',2017),('The Little Mermaid',2023),('Cinderella',2015),('Alice in Wonderland',2010),('Mulan',2020),('Snow White',2025),('Pinocchio',2002),('The Little Prince',1974)}
MAYBE_A={'The Adventures of Rocky and Bullwinkle',"Chip 'n Dale: Rescue Rangers","Gabby's Dollhouse: The Movie",'Walking with Dinosaurs','A Scanner Darkly','Waking Life','Saving Bikini Bottom: The Sandy Cheeks Movie','The Pagemaster','Coyote vs. Acme','So Dear to My Heart','The Three Caballeros','Fun and Fancy Free','The SpongeBob Movie: Sponge on the Run','The Congress','Arthur and the Minimoys',('Avatar',2009),'Avatar: The Way of Water','Avatar: Fire and Ash',('The Lion King',2019),'Mufasa: The Lion King',('The Jungle Book',2016),('Tom and Jerry',2021),('Tom & Jerry',2021),('Lilo & Stitch',2025),('How to Train Your Dragon',2025),
 'Who Framed Roger Rabbit','Space Jam','Space Jam: A New Legacy','Sonic the Hedgehog','Sonic the Hedgehog 2','Sonic the Hedgehog 3','Alvin and the Chipmunks','Alvin and the Chipmunks: The Squeakquel','Alvin and the Chipmunks: Chipwrecked','Alvin and the Chipmunks: The Road Chip','The Smurfs','The Smurfs 2','Garfield: The Movie','Garfield: A Tail of Two Kitties','Scooby-Doo','Scooby-Doo 2: Monsters Unleashed','Stuart Little','Stuart Little 2','Paddington','Paddington 2','Paddington in Peru','Mary Poppins','Mary Poppins Returns','Enchanted','Disenchanted','The SpongeBob Movie: Sponge Out of Water','Detective Pikachu','Peter Rabbit','Peter Rabbit 2: The Runaway',"Pete's Dragon",'Christopher Robin','Looney Tunes: Back in Action','Yogi Bear','Casper','G-Force','Bedknobs and Broomsticks','Song of the South','James and the Giant Peach','Cool World','Osmosis Jones','Tron','Cats & Dogs','Marmaduke','Hop','A Minecraft Movie','Clifford the Big Red Dog','Happy Feet Two','Beowulf','Ted','Ted 2','Rango','Loving Vincent','Flow','IF','Woody Woodpecker'}-{'Happy Feet Two','Beowulf','Rango','Loving Vincent','Flow'}
MAYBE_H={'Disaster Movie','Violent Night 2',"Garfield's Pet Force",'Barb Wire','The Adventures of Buckaroo Banzai Across the 8th Dimension','Paw Patrol: The Mighty Movie','Orgazmo','Tank Girl','Max Steel','Ultraviolet','Despicable Me 4','Scoob!','The Lego Ninjago Movie','Dog Man','Masters of the Universe','I Am Number Four','The One','Son of the Mask','The League of Extraordinary Gentlemen','Moonwalker','Chronicle','Superhero Movie','Astro Boy','Dragon Ball Super: Super Hero','The Crow','Clayface','Nacho Libre','Inspector Gadget','Mystery Men','The Shadow','Sheena','Mighty Morphin Power Rangers: The Movie','Power Rangers','Teenage Mutant Ninja Turtles II: The Secret of the Ooze','Teenage Mutant Ninja Turtles III','Teenage Mutant Ninja Turtles: Mutant Mayhem','TMNT','The Rocketeer','The Spirit','Hercules','V for Vendetta','Joker','Joker: Folie à Deux','Megamind','Despicable Me','Hancock','Blade','Ghost Rider','Men in Black','The Mask','RoboCop','RoboCop 2','RoboCop 3','Lightyear','Constantine','Captain Underpants: The First Epic Movie','Ghostbusters','Ghostbusters: Afterlife','Ghostbusters: Frozen Empire','Judge Dredd','Dredd','Jingle All the Way','Dragonball Evolution','Paw Patrol: The Movie','PAW Patrol: The Movie','Æon Flux','Jonah Hex','Flash Gordon','Howard the Duck','Teenage Mutant Ninja Turtles','Teenage Mutant Ninja Turtles: Out of the Shadows','Unbreakable','Glass','Split'}
MAYBE_M={'Sinners','The Wicker Man','The Red Shoes','Selena','Ray','Walk the Line','Step Up','Step Up 2: The Streets','Step Up 3D','Coyote Ugly','A Complete Unknown','The Doors','Bob Marley: One Love','Cat Ballou','Save the Last Dance','Music and Lyrics','Yesterday',"I'm Not There",'Copying Beethoven','Music of the Heart','The Legend of 1900','The Country Girl','Once','La Vie en Rose','Pink Floyd: Live at Pompeii','Searching for Sugar Man','Hannah Montana: The Movie','The Lizzie McGuire Movie','Blues Brothers 2000','Labyrinth','Smurfs','Going My Way','New York, New York','The Rose','Sing Street','Emilia Pérez','Happy Feet Two','KPop Demon Hunters','Ballerina','One Piece Film: Red','Belle','Amy','24 Hour Party People','Miles Ahead','Honey','Sid and Nancy','Woodstock','The Parent Trap','Confessions of a Teenage Drama Queen','The Cotton Club','We Are Your Friends','Buena Vista Social Club','Take the Lead','That Thing You Do!','Streets of Fire','The Preacher\'s Wife','Fame','8 Mile','Straight Outta Compton','Almost Famous','Turning Red','Space Jam','Space Jam: A New Legacy','Dirty Dancing','PK','Joker: Folie à Deux','Brother Bear','Bohemian Rhapsody','Michael','Pitch Perfect','Pitch Perfect 2','Pitch Perfect 3','Sister Act','Sister Act 2: Back in the Habit','August Rush','Shine','Nashville','Begin Again','Fantasia','Fantasia 2000',"Monty Python's The Meaning of Life",'Whisper of the Heart','Gnomeo & Juliet','Teen Titans Go! To the Movies','Footloose','Hoodwinked!','A Star Is Born','Home on the Range','Smallfoot','The Blues Brothers','Dancer in the Dark','The Jungle Book 2','Tarzan','Alvin and the Chipmunks','Alvin and the Chipmunks: The Squeakquel','Alvin and the Chipmunks: Chipwrecked','Alvin and the Chipmunks: The Road Chip','The Muppets','Happy Feet','Flashdance','Saturday Night Fever'}
MAYBE_X={'The Chronicles of Riddick','Ghost Rider: Spirit of Vengeance','Ghostbusters','Ghostbusters: Afterlife','Ghostbusters II','The New Mutants','Morbius','Hellboy','Hellboy II: The Golden Army','The Stepford Wives','Gremlins','Gremlins 2: The New Batch','Beetlejuice','Beetlejuice Beetlejuice','Jurassic Park','The Lost World: Jurassic Park','Jurassic Park III','King Kong','Godzilla','Cloverfield','The Mummy','Ghost'}
RENAME={"Harry Potter and the Philosopher's Stone":"Harry Potter and the Sorcerer's Stone"}
rows=[];diff=[];none=0
for t,f in sorted(films.items(),key=lambda x:-x[1]['n']):
    o=w.get(t)
    if not o or not o['text'] or re.search(r'\((?:film )?series\)|franchise|trilogy',t): continue
    x=clean(o['text']);c=o['cats'];cs=' | '.join(c);g=gross(field(x,'gross'));d=wd.get(f['q']);d=d and d/1e6
    if re.search(r'concert tours',cs) or re.search(r'World Tour$|: Phase ',t) and 'Trolls' not in t: continue
    if g and g>3500: g=d if d and d<3500 else None
    if (g is None or g<.3) and d and d>1: g=d
    if g is None: none+=1;continue   # no dollar figure on Wikipedia: leave it out
    if d and (g/d>1.25 or d/g>1.25) and max(g,d)>20: diff.append((f['n'],t,round(g),round(d)))
    y=re.search(r'(\d{4}) films',cs);rel=re.search(r'(19|20)\d\d',field(x,'released'))
    yrs=[int(a) for a in re.findall(r'(?:^|\| )(\d{4}) films',cs)];year=int(rel.group()) if rel else (min(yrs) if yrs else f['y'])
    title=re.sub(r'\s*\([^()]*(?:film|movie)[^()]*\)$','',t)
    title=RENAME.get(title,title)
    if g<3 and year<1965: continue   # early films often list US rentals only
    F=[]
    def has(p): return re.search(p,cs,re.I)
    mcu='Marvel Cinematic Universe' in cs
    if title in MAYBE_A or (title,year) in MAYBE_A: F.append('a?')
    elif title in YES_A or any(re.search(r'animated films|animated feature',k) and not re.search(r'remake|based on|live.action',k,re.I) for k in c) and not (title in NOT_A or (title,year) in NOT_A): F.append('a')
    if has(r'\bsequel films|legacy sequels'): F.append('s')
    elif has(r'prequel|spin-off|reboot|interquel') or mcu: F.append('s?')
    if title in MAYBE_H: F.append('h?')
    elif has(r'superhero'): F.append('h')
    elif has(r'based on (marvel|dc) comics') : F.append('h?')
    if 'Pixar animated films' in c: F.append('p')
    if 'Best Picture Academy Award winners' in c: F.append('o')
    if has(r'Walt Disney Pictures|Walt Disney Animation Studios|Pixar animated'): F.append('d')
    elif mcu or has(r'Lucasfilm|Touchstone Pictures|Marvel Studios|Disney animated') or (year>=2019 and has(r'20th Century Studios')): F.append('d?')
    if title in MAYBE_M: F.append('m?')
    elif has(r'musical') : F.append('m' if sum(bool(re.search(r'musical (?:[\w-]+ )?(?:[\w-]+ )?films|musicals$',k)) for k in c)>=3 else 'm?')
    elif has(r'films about (?:music|dance|singers)|biographical films about (?:singers|music)|dance films') and title!='Toy Story 2': F.append('m?')
    if title in MAYBE_X: F.append('x?')
    elif has(r'horror'): F.append('x?' if 'a' in F or has(r'comedy.horror|horror.comedy|horror parod|action horror|horror action|adventure horror|children') else 'x')
    elif has(r'slasher|zombie|supernatural thriller'): F.append('x?')
    st=[];[st.append(n) for n in names(field(x,'starring')) if n not in st]
    extra=[s for s,l in cast.items() if t in l and s not in st and s not in field(x,'starring')]
    by=names(field(x,'director'))
    bill=field(x,'starring');star=[s for s in cast if s in st or s in bill];dirs=[s for s in by if s in ('Steven Spielberg',)]
    rows.append([title,year,max(0,round(g)),' '.join(F),','.join(star),','.join(extra),','.join(dirs)])
# nicknames: the part before a colon for the best-known film of a series, and the part after it
also={};owner={}
MORE={'Star Wars':['A New Hope','Star Wars A New Hope'],'E.T. the Extra-Terrestrial':['ET','Extra Terrestrial'],'Furious 7':['Fast and Furious 7','Fast 7'],'The Fast and the Furious':['Fast and Furious'],'Seven':['Se7en'],"Ocean's Eleven":["Ocean's 11"],'Birdman':[],'Dr. Strangelove':[],'Return of the Jedi':['Star Wars Return of the Jedi'],'The Empire Strikes Back':['Star Wars Empire Strikes Back','Empire'],'Raiders of the Lost Ark':['Indiana Jones','Indiana Jones and the Raiders of the Lost Ark'],'The Avengers':[],'Avengers: Endgame':['Endgame'],'Avengers: Infinity War':['Infinity War'],"Harry Potter and the Sorcerer's Stone":["Harry Potter and the Philosopher's Stone","Philosopher's Stone"],'The Lord of the Rings: The Fellowship of the Ring':['Lord of the Rings','LOTR'],"Fast Five":['Fast and Furious 5','Fast 5'],'Fast & Furious 6':['Fast 6'],'The Fate of the Furious':['Fast and Furious 8','Fast 8'],'F9':['Fast and Furious 9','Fast 9'],'Dune: Part Two':['Dune 2'],'Wicked':['Wicked Part One'],'Black Panther: Wakanda Forever':['Black Panther 2'],'Guardians of the Galaxy Vol. 2':[],'Terminator 2: Judgment Day':['T2'],'Dumb and Dumber':['Dumb & Dumber'],"Pirates of the Caribbean: The Curse of the Black Pearl":['Pirates of the Caribbean'],'Top Gun: Maverick':['Top Gun 2'],'Mission: Impossible':[],'The Twilight Saga: New Moon':['New Moon','Twilight New Moon'],'Borat':[]}
for i,r in enumerate(rows):
    t=r[0];a=list(MORE.get(t,[]))
    if ': ' in t:
        h,b=t.split(': ',1)
        if h not in owner: owner[h]=i;a.append(h)
        if len(b)>6: a.append(b)
    m=re.match(r'(Harry Potter|Indiana Jones|Percy Jackson[^a-z]*) and the (.+)',t)
    if m: a.append(m.group(2)); (m.group(1) not in owner and (owner.__setitem__(m.group(1),i),a.append(m.group(1))))
    r.append(','.join(x.replace(',','') for x in a))
json_out='\n'.join('|'.join(map(str,[r[0],r[1],r[2],r[3],r[4],r[5],r[6],r[7]])) for r in rows)
assert '`' not in json_out and '${' not in json_out
open(OUT,'w').write('''// Movies the usher knows, best known first. Built from Wikipedia and Wikidata on January 1, 2027.
//   title | year | worldwide box office in millions of US dollars, re-releases included | facts | billed stars we make rules about | the same stars in small or unbilled parts | director | nicknames
// Facts: a animated, s sequel, h superhero, p Pixar, o won Best Picture, d Disney, m musical, x horror. A question mark means people would argue.
const MOVIES = `
'''+json_out+'''
`.trim().split('\\n').map((line, rank) => {
  const [title, year, gross, facts, cast, small, by, also] = line.split('|'), list = s => s ? s.split(',') : [];
  return { rank, title, year: +year, gross: +gross, flags: facts.split(' '), cast: list(cast), small: list(small), by: list(by), also: list(also) };
});
if (typeof module !== 'undefined') module.exports = { MOVIES };
''')
print(len(rows),'films; no dollar gross',none,'; disagree',len(diff))
for d in diff[:int(sys.argv[2]) if len(sys.argv)>2 else 60]: print(*d)
