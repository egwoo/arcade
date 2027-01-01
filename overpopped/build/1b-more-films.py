# Well-known English-language films that Wikidata lists without a box office figure.
import urllib.request,urllib.parse,json,time
def sparql(q):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'movie-game-data/1.0 (hobby script)','Accept':'application/sparql-results+json'})
    return json.load(urllib.request.urlopen(r,timeout=90))['results']['bindings']
films=json.load(open('films.json'));add={}
for y in range(1937,2027):
    q=f'''SELECT ?f ?t ?n WHERE {{ ?f wdt:P577 ?d; wdt:P364 wd:Q1860; wikibase:sitelinks ?n. FILTER(?d>="{y}-01-01T00:00:00Z"^^xsd:dateTime && ?d<"{y+1}-01-01T00:00:00Z"^^xsd:dateTime) FILTER(?n>=18) ?f wdt:P31/wdt:P279* wd:Q11424.
    ?a schema:about ?f; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t. }} GROUP BY ?f ?t ?n'''
    for k in range(4):
        try: rows=sparql(q);break
        except Exception as e: print(y,repr(e)[:80],flush=True);time.sleep(8*(k+1));rows=[]
    for r in rows:
        t=r['t']['value']
        if t not in films: add.setdefault(t,{'q':r['f']['value'].split('/')[-1],'n':int(r['n']['value']),'y':y})
    time.sleep(.5)
films.update(add);json.dump(films,open('films.json','w'));print('added',len(add),'over 30 links:',sum(v['n']>=30 for v in add.values()))
print([t in films for t in ['Moana 2','Despicable Me 4','Toy Story 5','Mean Girls','Clueless','Dumbo (2019 film)','Elemental (2023 film)']])
