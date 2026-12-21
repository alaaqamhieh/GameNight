import json
G=json.load(open('grids.json'))
avoid=set('maria slave idiot genes reed lords tens rates loans sept'.split())
def words(g):
    A=[];D=[]
    for r in range(5):
        for seg in g[r].split('#'):
            if len(seg)>=3: A.append(seg)
    for c in range(5):
        col=''.join(g[r][c] for r in range(5))
        for seg in col.split('#'):
            if len(seg)>=3: D.append(seg)
    return A,D
for i,g in enumerate(G):
    A,D=words(g); bad=[w for w in A+D if w in avoid]
    print(i, 'A:',' '.join(A),'| D:',' '.join(D), '  BAD' if bad else '')
