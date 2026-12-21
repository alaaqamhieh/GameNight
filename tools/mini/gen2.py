import wordfreq, random, json, re, sys
from lists import THREE, FOUR, FIVE, words
W={3:THREE,4:FOUR,5:FIVE}
rank = {w: i for i, w in enumerate(words)}
for w in THREE: rank.setdefault(w, 3000)
PATTERNS = {
 'c2': ["#....", ".....", ".....", ".....", "....#"],
 'c4': ["#...#", ".....", ".....", ".....", "#...#"],
 'l2': ["##...", ".....", ".....", ".....", "...##"],
 'r2': ["...##", ".....", ".....", ".....", "##..."],
}
def slots(p):
    S=[]
    for r in range(5):
        c=0
        while c<5:
            if p[r][c]=='#': c+=1; continue
            s=c
            while c<5 and p[r][c]!='#': c+=1
            if c-s>=3: S.append(('A',r,s,c-s,[(r,x) for x in range(s,c)]))
    for c in range(5):
        r=0
        while r<5:
            if p[r][c]=='#': r+=1; continue
            s=r
            while r<5 and p[r][c]!='#': r+=1
            if r-s>=3: S.append(('D',s,c,r-s,[(y,c) for y in range(s,r)]))
    return S
def fill(p, rng, limit):
    S=slots(p); grid={}
    used=set()
    lists={L: W[L][:limit[L]] for L in W}
    def cands(s):
        pat=''.join(grid.get(cell,'.') for cell in s[4])
        rx=re.compile(pat)
        return [w for w in lists[s[3]] if w not in used and rx.fullmatch(w)]
    filled=[False]*len(S)
    steps=[0]
    def rec():
        steps[0]+=1
        if steps[0]>20000: return False
        best=None;bc=None
        for i,s in enumerate(S):
            if filled[i]: continue
            c=cands(s)
            if not c: return False
            if best is None or len(c)<len(bc): best,bc=i,c
        if best is None: return True
        s=S[best]; c=bc[:]
        rng.shuffle(c); c.sort(key=lambda w: rank[w]//400)
        for w in c[:30]:
            prev={cell:grid.get(cell) for cell in s[4]}
            for cell,ch in zip(s[4],w): grid[cell]=ch
            filled[best]=True; used.add(w)
            if rec(): return True
            filled[best]=False; used.discard(w)
            for cell,v in prev.items():
                if v is None: grid.pop(cell,None)
                else: grid[cell]=v
        return False
    if rec():
        return [''.join('#' if p[r][c]=='#' else grid[(r,c)] for c in range(5)) for r in range(5)]
out=[]
rng=random.Random(int(sys.argv[1]) if len(sys.argv)>1 else 1)
tries=0
while len(out)<int(sys.argv[2] if len(sys.argv)>2 else 40) and tries<400:
    tries+=1
    name=rng.choice(list(PATTERNS))
    g=fill(PATTERNS[name], rng, {3:400,4:900,5:1300})
    if g and g not in out:
        out.append(g); print(' '.join(g), file=sys.stderr, flush=True); json.dump(out, open('/home/user/work/mini/grids.json','w'))
json.dump(out, open('/home/user/work/mini/grids.json','w'))
