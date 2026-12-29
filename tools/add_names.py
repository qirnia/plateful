# Step 2. Adds everyday names and default portions from tools/aliases.txt to usda.json.
#   python3 tools/add_names.py   (run from the repository folder)
import json,re
P='./';U=[r[:7] for r in json.load(open(P+'usda.json'))];by={r[1]:r for r in U};bad=0
for l in open(P+'tools/aliases.txt'):
    n,k,d,p=l.rstrip('\n').split('|');r=by.get(d)
    if not r: print('MISSING',d);bad+=1;continue
    if p:
        i=next((i for i,x in enumerate(r[6]) if x[0].lower().startswith(p)),None)
        if i is None: print('PORTION?',n,r[6]);bad+=1
        else: r[6].insert(0,r[6].pop(i))
    r+= [n,k]
    a=r[6][0];print(f'{n}: {a[0]} {a[1]}g = {round(r[2]*a[1]/100)}',end='; ')
print('\nproblems',bad)
open(P+'usda.json','w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False) for r in U)+'\n]\n')
