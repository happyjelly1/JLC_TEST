import os, json, shutil, zipfile, sys
sys.stdout.reconfigure(encoding='utf-8')
orig = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light')
out = r'H:\AI\deepseek\JLC\output'
proj_out_root = os.path.join(out, 'project')
# clean old delivered project content and zips
for name in os.listdir(proj_out_root):
    p = os.path.join(proj_out_root, name)
    if os.path.isdir(p): shutil.rmtree(p)
    else: os.remove(p)
for fn in ['Li-ion-555-Breathing-Light.eprj3.zip', 'Li-ion-555-Breathing-Light_Deliverables.zip']:
    p = os.path.join(out, fn)
    if os.path.exists(p): os.remove(p)
new_name = 'Li-ion 555 Breathing Light v1.0'
dst = os.path.join(proj_out_root, new_name)
def ignore(dir, names):
    ignored = set()
    if os.path.abspath(dir) == os.path.abspath(orig):
        for x in ['export','cache.2','cache.model.1','database','logs']:
            if x in names: ignored.add(x)
    return ignored
shutil.copytree(orig, dst, ignore=ignore)
# manifest rename + name field update, keeping valid JSON (no BOM)
old_manifest = os.path.join(dst, 'Li-ion 555 Breathing Light.eprj3')
with open(old_manifest, 'r', encoding='utf-8') as f:
    manifest = json.load(f)
manifest['name'] = new_name
new_manifest = os.path.join(dst, new_name + '.eprj3')
with open(new_manifest, 'w', encoding='utf-8') as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)
os.remove(old_manifest)
# zip the project folder
zip_path = os.path.join(out, 'Li-ion-555-Breathing-Light-v1.0.eprj3.zip')
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, dirs, files in os.walk(proj_out_root):
        for fn in files:
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, proj_out_root)
            z.write(full, rel)
# verify manifest
with open(new_manifest, 'r', encoding='utf-8') as f:
    m = json.load(f)
print('project:', new_manifest)
print('manifest name:', m.get('name'), 'format:', m.get('format'))
print('project zip:', zip_path, os.path.getsize(zip_path))
