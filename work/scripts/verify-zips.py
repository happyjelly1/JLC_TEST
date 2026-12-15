import zipfile, os
out = r'H:\AI\deepseek\JLC\output'
for fn in ['Li-ion-555-Breathing-Light_Deliverables.zip','Li-ion-555-Breathing-Light.eprj3.zip','manufacturing/Gerber.zip']:
    p = os.path.join(out, fn)
    with zipfile.ZipFile(p) as z:
        print('ARCHIVE', fn, 'entries', len(z.infolist()), 'test', z.testzip())
        if fn.endswith('Deliverables.zip'):
            for i in z.infolist():
                print('  ', i.filename, i.file_size)
        elif fn.endswith('eprj3.zip'):
            for i in z.infolist(): print('  ', i.filename, i.file_size)
        else:
            for i in z.infolist(): print('  ', i.filename, i.file_size)
