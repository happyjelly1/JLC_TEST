# Build the two release archives of the JLC repo for a given version (same layout as the v1.0 archives).
# usage: python -I -X utf8 mkrelease.py <repo> <version>     e.g. v1.1
import sys, os, zipfile

repo, ver = sys.argv[1], sys.argv[2]
proj = 'Li-ion 555 Breathing Light ' + ver
proj_dir = os.path.join(repo, 'project', proj)
eprj_zip = 'Li-ion-555-Breathing-Light-%s.eprj3.zip' % ver
deliv_zip = 'Li-ion-555-Breathing-Light-%s_Deliverables.zip' % ver

# 1) project archive: the six source files under the project folder name
proj_files = []
for root, dirs, files in os.walk(proj_dir):
    for f in sorted(files):
        full = os.path.join(root, f)
        proj_files.append((proj + '/' + os.path.relpath(full, proj_dir).replace(os.sep, '/'), full))
with zipfile.ZipFile(os.path.join(repo, eprj_zip), 'w', zipfile.ZIP_DEFLATED) as z:
    for arc, full in proj_files:
        z.write(full, arc)
print(eprj_zip, ':', len(proj_files), 'files')
for arc, full in proj_files:
    print('   ', arc, os.path.getsize(full))

# 2) deliverables archive: README, BOM.csv, project archive, docs/, manufacturing/, project sources
members = [('README.md', os.path.join(repo, 'README.md')), ('BOM.csv', os.path.join(repo, 'BOM.csv')), (eprj_zip, os.path.join(repo, eprj_zip))]
for sub in ('docs', 'manufacturing'):
    d = os.path.join(repo, sub)
    for f in sorted(os.listdir(d)):
        if os.path.isfile(os.path.join(d, f)):
            members.append((sub + '/' + f, os.path.join(d, f)))
for arc, full in proj_files:
    members.append(('project/' + arc, full))
out = os.path.join(repo, deliv_zip)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for arc, full in members:
        z.write(full, arc)
print(deliv_zip, ':', len(members), 'files,', os.path.getsize(out), 'bytes')
# verify
for name in (eprj_zip, deliv_zip):
    with zipfile.ZipFile(os.path.join(repo, name)) as z:
        bad = z.testzip()
        print('verify', name, 'entries', len(z.namelist()), 'corrupt entry:', bad)
