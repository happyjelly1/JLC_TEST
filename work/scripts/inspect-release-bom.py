import openpyxl, os, sys
sys.stdout.reconfigure(encoding='utf-8')
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
wb = openpyxl.load_workbook(os.path.join(exp, 'Li-ion_555_Breathing_Light_BOM_release.xlsx'), data_only=True)
ws = wb.active
for row in ws.iter_rows(values_only=True):
    vals = [str(v) if v is not None else '' for v in row]
    if any(vals): print('\t'.join(vals))
print('--- PnP D2 ---')
wb2 = openpyxl.load_workbook(os.path.join(exp, 'Li-ion_555_Breathing_Light_PickAndPlace_release.xlsx'), data_only=True)
ws2 = wb2.active
for row in ws2.iter_rows(values_only=True):
    vals = [str(v) if v is not None else '' for v in row]
    if vals and vals[0] in ('Designator','D2','R8','R4'):
        print('\t'.join(vals[:14]))
