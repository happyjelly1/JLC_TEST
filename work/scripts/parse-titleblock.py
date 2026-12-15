import json, os
p = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/sch/Schematic1/P1.esch2')
text = open(p, encoding='utf-8').read()
recs = []
for chunk in text.split('|'):
    pass
# records are separated by '|' but JSON may contain none; each record ends with '|'
# safer: split by '||' for payload parts using known pattern
parts = text.split('\n')
for line in parts:
    if '||' not in line: continue
    head, payload = line.split('||', 1)
    if '"type":"TABLE"' in head:
        try:
            obj = json.loads(payload.strip().rstrip('|'))
        except Exception as e:
            print('parse error', e)
            continue
        for cell in obj.get('tableCell', []):
            v = str(cell.get('value',''))
            if any(k in v for k in ['Size','A4','A3','Width','Height']) or '尺寸' in v:
                print(json.dumps({k: cell.get(k) for k in ['value','rowIndex','columnIndex','rowSpan','colSpan']}, ensure_ascii=False))
print('--- search A4/A3 occurrences ---')
for i,line in enumerate(parts,1):
    if 'A3' in line or 'A4' in line:
        print(i, line[:300])
