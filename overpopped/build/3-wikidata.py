import urllib.request,urllib.parse,json,re,time
def sparql(q):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'movie-game-data/1.0 (hobby script)','Accept':'application/sparql-results+json'})
    return json.load(urllib.request.urlopen(r,timeout=90))['results']['bindings']
stars=json.load(open('stars.json'));cast={}
for s in stars:
    rows=sparql('SELECT ?t WHERE { ?pa schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>; schema:name "%s"@en. ?f wdt:P161|wdt:P725 ?p. ?a schema:about ?f; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?t }'%s)
    cast[s]=sorted({r['t']['value'] for r in rows});print(s,len(cast[s]));time.sleep(1)
json.dump(cast,open('cast.json','w'))
films=json.load(open('films.json'));Q=[v['q'] for v in films.values()];g={}
for i in range(0,len(Q),300):
    for r in sparql('SELECT ?f (MAX(?b) AS ?m) WHERE { VALUES ?f {%s} ?f p:P2142/psv:P2142 [wikibase:quantityAmount ?b; wikibase:quantityUnit wd:Q4917] } GROUP BY ?f'%' '.join('wd:'+q for q in Q[i:i+300])): g[r['f']['value'].split('/')[-1]]=float(r['m']['value'])
    time.sleep(1)
json.dump(g,open('wdgross.json','w'));print(len(g))
