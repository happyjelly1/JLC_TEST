import json, os, shutil, sys
sys.stdout.reconfigure(encoding='utf-8')
# validate earlier renamed test manifest
p = r'H:\AI\deepseek\JLC\work\portable-test\Li-ion 555 Breathing Light v1.0\Li-ion 555 Breathing Light v1.0.eprj3'
try:
    obj = json.load(open(p, encoding='utf-8'))
    print('earlier test manifest valid, name=', obj.get('name'))
except Exception as e:
    print('earlier test manifest invalid:', e)
# make test copy inside EasyEDA project root with a unique name
src = r'H:\AI\deepseek\JLC\output\project\Li-ion 555 Breathing Light'
projroot = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects')
newname = 'Li-ion-555-v1-test'
dst = os.path.join(projroot, newname)
if os.path.exists(dst):
    shutil.rmtree(dst)
shutil.copytree(src, dst)
old_manifest = os.path.join(dst, 'Li-ion 555 Breathing Light.eprj3')
new_manifest = os.path.join(dst, newname + '.eprj3')
obj = json.load(open(old_manifest, encoding='utf-8'))
obj['name'] = newname
with open(new_manifest, 'w', encoding='utf-8') as f:
    json.dump(obj, f, ensure_ascii=False, indent=2)
os.remove(old_manifest)
print('created', new_manifest)
