"""Compare the structure of src/vi/mXX.txt with src/en/mXX.txt.  Usage: python3 tools/i18n/check.py m01 m02 ..."""
import os, sys; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from gen import parse_content
def keys(L):
    out=set()
    for lid,l in L.items():
        for k in ('metrics','lab'):
            if k in l: out.add((lid,k,str(sorted(l[k].keys()) if k=='metrics' else sorted((l[k].get('controls') or {}).keys()))))
        for i,s in enumerate(l['steps']):
            for k,v in s.items():
                if k=='notes': out|={(lid,i+1,'note',j,tuple(sorted(n.keys()))) for j,n in enumerate(v)}
                elif k=='lab': out.add((lid,i+1,'lab',str(sorted((v.get('controls') or {}).keys())), 'title' in v))
                else: out.add((lid,i+1,k))
    return out
for mid in sys.argv[1:]:
    en,qe=parse_content(os.path.join(HERE, 'src', 'en', f'{mid}.txt')); vi,qv=parse_content(os.path.join(HERE, 'src', 'vi', f'{mid}.txt'))
    a,b=keys(en),keys(vi)
    miss=sorted(a-b,key=str); extra=sorted(b-a,key=str)
    qbad=[i+1 for i,(x,y) in enumerate(zip(qe,qv)) if len(x.get('o',[]))!=len(y.get('o',[])) or set(x)!=set(y)]
    print(mid,'missing',miss[:8],'extra',extra[:5],'quiz',len(qe),len(qv),'quizbad',qbad)
