import json, os, io
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/sch/Schematic1/P1.esch2')
with io.open(p, 'r', encoding='utf-8', newline='') as f:
    lines = f.readlines()
special = None
for line in lines:
    if '||' not in line: continue
    head, payload = line.split('||', 1)
    if '"type":"COMPONENT"' not in head: continue
    try:
        hobj = json.loads(head)
        obj = json.loads(payload.rstrip().rstrip('|'))
    except Exception:
        continue
    dn = str(obj.get('attrs', {}).get('DeviceName', ''))
    if 'Drawing-Symbol' in dn:
        special = hobj.get('id')
        print('special component', special)
        break
if not special:
    raise SystemExit('drawing symbol not found')
changed = 0
out = []
for line in lines:
    if '||' in line and '"type":"ATTR"' in line:
        head, payload = line.split('||', 1)
        try: obj = json.loads(payload.rstrip().rstrip('|'))
        except Exception: obj = None
        if obj and obj.get('parentId') == special and obj.get('key') in ('Page Size', 'Size') and obj.get('value') == 'A4':
            line = line.replace('"value":"A4"', '"value":"A3"', 1)
            changed += 1
            print('patched', obj.get('key'))
    out.append(line)
with io.open(p, 'w', encoding='utf-8', newline='') as f:
    f.writelines(out)
print('changed', changed)
