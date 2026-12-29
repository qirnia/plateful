# Step 1. Turns the official USDA survey JSON into a compact table.
#   python3 tools/convert_usda.py surveyDownload.json usda.json
# Source: https://fdc.nal.usda.gov/download-datasets (Survey foods, FNDDS, October 2024)
import json,re,sys
L=json.load(open(sys.argv[1]))['SurveyFoods'];out=[];skip=0;names={}
for x in L:
    cat=x['wweiaFoodCategory']['wweiaFoodCategoryDescription']
    if re.search(r'baby|infant|formula|human milk',cat+' '+x['description'],re.I): skip+=1;continue
    N={n['nutrient']['number']:n.get('amount') for n in x['foodNutrients']}
    k=[N.get(c) for c in('208','203','205','204')]
    if None in k: skip+=1;print('no nutrients',x['description']);continue
    ps=[];q=None
    for p in sorted(x['foodPortions'],key=lambda p:p.get('sequenceNumber',99)):
        d,g=p['portionDescription'].strip(),p['gramWeight']
        if not g: continue
        if d.lower()=='quantity not specified': q=g;continue
        d=re.sub(r',? ?\bNFS\b|, NS as to .*$','',d)
        if not any(a==d for a,_ in ps): ps.append([d,round(g,1)])
    ps=[p for p in ps if not re.match(r'1 (cubic inch|surface inch)',p[0])] or ps
    if q:  # put USDA's typical amount first when it matches a named portion
        i=next((i for i,p in enumerate(ps) if abs(p[1]-q)<.6),None)
        if i is not None: ps.insert(0,ps.pop(i))
        else: ps.insert(0,['Typical serving',round(q,1)])
    ps=ps[:8] or [['100 g',100]]
    n=x['description'];s=re.sub(r',? NFS\b','',n);s=re.sub(r'\bNS as to (.+?)(?=,|$)',r'\1 not specified',s)
    names.setdefault(s,[]).append((n,len(out)));out.append([x['fdcId'],s]+[round(v,1) for v in k]+[ps])
for s,v in names.items():
    if len(v)>1:
        for n,i in v: out[i][1]=n
print(len(out),'kept',skip,'skipped')
open(sys.argv[2],'w').write('[\n'+',\n'.join(json.dumps(r,separators=(',',':'),ensure_ascii=False) for r in out)+'\n]\n')
