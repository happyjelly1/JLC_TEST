import openpyxl, csv, os, sys
sys.stdout.reconfigure(encoding='utf-8')
src = r'H:\AI\deepseek\JLC\output\manufacturing\BOM.xlsx'
wb = openpyxl.load_workbook(src, data_only=True)
ws = wb.active
rows = list(ws.iter_rows(values_only=True))
header = [str(x) if x is not None else '' for x in rows[0]]
data = rows[1:]
notes = {
 'C1': '555 timing capacitor (with R1/R2); X7R 25 V',
 'C2': '555 output RC filter, 100k/10uF -> tau ~1 s',
 'C3,C6,C8': 'Bulk decoupling at 555 VCC / USB VBUS / battery BAT',
 'C4,C7,C9': '100 nF decoupling; C9 is DW01 VDD bypass',
 'C5': '555 control-voltage (CV) decoupling',
 'D1': 'Red 0805 charge-status LED (CHRG, active low)',
 'D2': 'Green 0603 charge-complete LED (STDBY, active low)',
 'D3': '5 mm red breathing LED, driven by Q1 (THT)',
 'J1': '1S Li-ion battery connector, PH2.0 2P; pin 1 = BAT+, pin 2 = BAT-',
 'Q1': 'NPN emitter-degenerated LED driver (S8050)',
 'R1': '555 timing resistor VCC -> DISCH',
 'R2': '555 timing resistor DISCH -> THRES/TRIG (sets ~3.05 s period)',
 'R3': '555 OUT -> RC filter resistor',
 'R4': 'Breathing LED current limit',
 'R5': 'Emitter degeneration for smooth LED ramp',
 'R6': 'TP4056 PROG resistor; Icharge ~ 1200 / 2.21k ~ 0.54 A',
 'R7,R8': 'Charge/standby LED current-limit resistors',
 'R9,R10': 'USB-C CC1/CC2 5.1 kOhm sink pull-downs',
 'R11': 'DW01 VDD series resistor (100 Ohm)',
 'R12': 'DW01 VM/CS resistor to GND (2 kOhm)',
 'SW1': 'Power switch for 555 + LED load only; charger stays connected',
 'U1': 'CMOS 555 timer; works from 2 V to 15 V',
 'U2': 'Single-cell Li-ion linear charger, 4.2 V CV, 0.54 A set',
 'U3': 'Single-cell Li-ion protection controller',
 'U4': 'Dual N-channel MOSFET, back-to-back battery protection switch',
 'USB1': 'USB-C 16P sink; CC1/CC2 pulled down for 5 V request; VBUS -> TP4056',
}
by_ref = {}
for r in data:
    no, qty, comment, designator, footprint, value, mpn, manufacturer, supplier_part, supplier = r
    by_ref[str(designator)] = {
        'Item': no, 'Qty': qty, 'Reference': designator, 'Value': value,
        'Comment': comment, 'LCSC Part #': supplier_part, 'Manufacturer': manufacturer,
        'Manufacturer Part #': mpn, 'Package': footprint, 'Notes': notes.get(str(designator), '')
    }
out = r'H:\AI\deepseek\JLC\output\BOM.csv'
cols = ['Item','Qty','Reference','Value','Comment','LCSC Part #','Manufacturer','Manufacturer Part #','Package','Notes']
with open(out, 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for r in data:
        designator = str(r[3])
        w.writerow(by_ref[designator])
print('wrote', out)
for r in data[:5]:
    print(r)
