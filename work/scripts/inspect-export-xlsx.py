import openpyxl, os, json
exp = os.path.expanduser(r'~/Documents/LCEDA-Pro/projects/Li-ion 555 Breathing Light/export')
for fn in [r'Li-ion_555_Breathing_Light_BOM.xlsx', r'Li-ion_555_Breathing_Light_PickAndPlace.xlsx']:
    p = os.path.join(exp, fn)
    wb = openpyxl.load_workbook(p, data_only=True)
    print('FILE', fn)
    for ws in wb.worksheets:
        print('SHEET', ws.title, 'dims', ws.max_row, ws.max_column)
        for row in ws.iter_rows(values_only=True):
            vals = ['' if v is None else str(v) for v in row]
            if any(vals): print('\t'.join(vals))
        print('---')
