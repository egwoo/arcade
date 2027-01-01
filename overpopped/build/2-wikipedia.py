import urllib.request,urllib.parse,urllib.error,json,time,sys,os
UA={'User-Agent':'movie-game-data/1.0 (hobby script)'}
films=json.load(open('films.json'));T=sorted(films,key=lambda t:-films[t]['n']);out=json.load(open('wiki.json')) if os.path.exists('wiki.json') else {};T=[t for t in T if t not in out];print('left',len(T),flush=True)
def get(p):
    d=urllib.parse.urlencode({**p,'format':'json','formatversion':2,'maxlag':5}).encode()
    for k in range(8):
        try:
            j=json.load(urllib.request.urlopen(urllib.request.Request('https://en.wikipedia.org/w/api.php',data=d,headers=UA),timeout=40))
            if 'error' in j: print('api',j['error'].get('code'),flush=True);time.sleep(5);continue
            return j
        except urllib.error.HTTPError as e:
            w=min(60,int(e.headers.get('Retry-After') or 5*(k+1)));print(e.code,'wait',w,flush=True);time.sleep(w)
        except Exception as e: print(repr(e)[:90],flush=True);time.sleep(4)
    raise SystemExit('gave up')
for i in range(0,len(T),50):
    base={'action':'query','titles':'|'.join(T[i:i+50]),'redirects':1}
    def eat(j):
        back={r['to']:r['from'] for r in j['query'].get('redirects',[])}
        for g in j['query']['pages']:
            o=out.setdefault(back.get(g['title'],g['title']),{'text':'','cats':[]})
            if g.get('revisions'): o['text']=g['revisions'][0]['slots']['main']['content']
            o['cats']+=[c['title'][9:] for c in g.get('categories',[])]
    eat(get({**base,'prop':'revisions','rvprop':'content','rvslots':'main','rvsection':0}));time.sleep(.5)
    cont={}
    while True:
        j=get({**base,'prop':'categories','cllimit':'max','clshow':'!hidden',**cont});eat(j);time.sleep(.5)
        if 'continue' not in j: break
        cont=j['continue']
    if i%100==0: print(i,len(out),flush=True);json.dump(out,open('wiki.json','w'))
json.dump(out,open('wiki.json','w'));print('done',len(out),sum(bool(o['text']) for o in out.values()))
