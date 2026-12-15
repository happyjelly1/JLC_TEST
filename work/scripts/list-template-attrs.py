import json, os
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/sch/Schematic1/P1.esch2')
lines = open(p, encoding='utf-8').read().splitlines()
for i,line in enumerate(lines,1):
    if '"type":"ATTR"' not in line or '||' not in line: continue
    head,payload = line.split('||',1)
    try: obj=json.loads(payload.rstrip('|'))
    except: continue
    if obj.get('parentId')=='4147cfd25577a4e4' or obj.get('key') in ('Page Size','Size','Width','Height'):
        print(i, json.dumps({k:obj.get(k) for k in ('key','value','x','y','visible','keyVisible','valueVisible')}, ensure_ascii=False))
    if obj.get('parentId')=='4147cfd25577a4e4' and obj.get('key')=='Page Size':
        print('FULL', json.dumps(obj, ensure_ascii=False))
