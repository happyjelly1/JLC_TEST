import json, os
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/sch/Schematic1/P1.esch2')
for i,line in enumerate(open(p, encoding='utf-8'),1):
    if '"type":"ATTR"' not in line or '||' not in line: continue
    head, payload = line.split('||',1)
    try: obj=json.loads(payload.rstrip().rstrip('|'))
    except: continue
    if obj.get('key') in ('Page Size','Size') or obj.get('parentId')=='4147cfd25577a4e4' and obj.get('value') in ('A4','A3'):
        print(i, obj.get('parentId'), obj.get('key'), repr(obj.get('value')))
