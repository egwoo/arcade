import urllib.request,urllib.parse,json,time,sys
UA={'User-Agent':'movie-game-data/1.0 (hobby script)'}
def sparql(q):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={**UA,'Accept':'application/sparql-results+json'})
    return json.load(urllib.request.urlopen(r,timeout=90))['results']['bindings']
out={}
for y in range(1930,2027):
    q=f'''SELECT ?f ?t ?n (MIN(?d) AS ?date) WHERE {{ ?f wdt:P2142 ?b; wdt:P577 ?d; wikibase:sitelinks ?n. FILTER(?d>="{y}-01-01T00:00:00Z"^^xsd:dateTime && ?d<"{y+1}-01-01T00:00:00Z"^^xsd:dateTime) FILTER(?n>=18)
    ?a schema:about ?f; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t. }} GROUP BY ?f ?t ?n'''
    for k in range(4):
        try: rows=sparql(q);break
        except Exception as e: print(y,e,file=sys.stderr);time.sleep(8*(k+1));rows=[]
    for r in rows:
        o=out.setdefault(r['t']['value'],{'q':r['f']['value'].split('/')[-1],'n':int(r['n']['value']),'y':y})
        o['y']=min(o['y'],y)
    time.sleep(.6)
json.dump(out,open('films.json','w'));print(len(out))
