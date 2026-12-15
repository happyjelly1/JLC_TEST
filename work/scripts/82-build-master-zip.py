import os, zipfile, json, sys
sys.stdout.reconfigure(encoding='utf-8')
out = r'H:\AI\deepseek\JLC\output'
master = os.path.join(out, 'Li-ion-555-Breathing-Light-v1.0_Deliverables.zip')
if os.path.exists(master): os.remove(master)
items = ['README.md','BOM.csv','Li-ion-555-Breathing-Light-v1.0.eprj3.zip','docs','manufacturing','project']
with zipfile.ZipFile(master, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for item in items:
        p = os.path.join(out, item)
        if os.path.isfile(p):
            z.write(p, item)
        else:
            for root, dirs, files in os.walk(p):
                for fn in files:
                    full = os.path.join(root, fn)
                    rel = os.path.relpath(full, out)
                    z.write(full, rel)
with zipfile.ZipFile(master) as z:
    print('master test:', z.testzip(), 'entries:', len(z.infolist()))
    for i in z.infolist():
        if i.filename.endswith('.eprj3') or i.filename.endswith('.zip') or i.filename.endswith('README.md'):
            print(' ', i.filename, i.file_size)
# validate versioned manifest in output project
mp = os.path.join(out, 'project', 'Li-ion 555 Breathing Light v1.0', 'Li-ion 555 Breathing Light v1.0.eprj3')
m = json.load(open(mp, encoding='utf-8'))
print('manifest valid:', m.get('name'), m.get('format'))
print('master size:', os.path.getsize(master))
